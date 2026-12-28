export type MetronomePhase = 'idle' | 'work' | 'break';

const CONFIG_STORAGE_KEY = 'metronome-config';

/** Allowed integer range per numeric setting; mirrors the UI input limits. */
const NUMERIC_LIMITS = {
	bpm: [30, 300],
	bpmIncreasePerRound: [0, 50],
	beatsPerMeasure: [1, 16],
	gapClickAudibleBars: [1, 16],
	gapClickSilentBars: [1, 16],
	workSeconds: [0, 3600],
	breakSeconds: [5, 3600],
	totalRounds: [1, 99]
} as const;

const BOOLEAN_KEYS = ['accentFirstBeat', 'gapClickEnabled', 'infiniteRounds'] as const;

type NumericKey = keyof typeof NUMERIC_LIMITS;
type BooleanKey = (typeof BOOLEAN_KEYS)[number];
export type MetronomeConfig = Record<NumericKey, number> & Record<BooleanKey, boolean>;

interface QueuedBeat {
	beatInMeasure: number;
	ctxTime: number;
	silent: boolean;
}

/**
 * Metronome engine with built-in interval timer.
 *
 * Audio scheduling uses the Web Audio API "lookahead" pattern (Chris Wilson):
 * a coarse JS timer wakes every 25ms and schedules any clicks due in the next
 * 100ms via AudioContext.currentTime, which is sample-accurate. This avoids
 * the drift you'd get from setInterval-driven playback.
 *
 * The class uses Svelte 5 runes ($state) for reactive UI fields and plain
 * private fields for the audio engine internals.
 */
export class Metronome {
	bpm = $state(100);
	/** Added to the base tempo at the start of each new round (round 1 uses base BPM). */
	bpmIncreasePerRound = $state(0);
	beatsPerMeasure = $state(4);
	accentFirstBeat = $state(false);
	/** Alternate audible bars with silent bars to train internal time. */
	gapClickEnabled = $state(false);
	/** Bars that sound before each silent gap (1–16). */
	gapClickAudibleBars = $state(1);
	/** Bars of silence after the audible stretch (1–16). */
	gapClickSilentBars = $state(1);
	workSeconds = $state(60);
	breakSeconds = $state(30);
	totalRounds = $state(4);
	infiniteRounds = $state(false);

	phase = $state<MetronomePhase>('idle');
	currentRound = $state(0);
	currentBeat = $state(0);
	/** True while the current beat falls in a gap-click silent stretch. */
	inGapSilence = $state(false);
	phaseRemainingMs = $state(0);
	phaseTotalMs = $state(0);

	#ctx: AudioContext | null = null;
	#scheduleInterval: ReturnType<typeof setInterval> | null = null;
	#uiInterval: ReturnType<typeof setInterval> | null = null;
	#phaseTimeout: ReturnType<typeof setTimeout> | null = null;
	#nextBeatTime = 0;
	#beatCounter = 0;
	#phaseEndsAtCtx = 0;
	#phaseEndsAtPerf = 0;
	#phaseStartedAtPerf = 0;
	#queuedBeats: QueuedBeat[] = [];

	/** Snapshot of the user-editable settings (reading it tracks them reactively). */
	get config(): MetronomeConfig {
		return {
			bpm: this.bpm,
			bpmIncreasePerRound: this.bpmIncreasePerRound,
			beatsPerMeasure: this.beatsPerMeasure,
			accentFirstBeat: this.accentFirstBeat,
			gapClickEnabled: this.gapClickEnabled,
			gapClickAudibleBars: this.gapClickAudibleBars,
			gapClickSilentBars: this.gapClickSilentBars,
			workSeconds: this.workSeconds,
			breakSeconds: this.breakSeconds,
			totalRounds: this.totalRounds,
			infiniteRounds: this.infiniteRounds
		};
	}

	/**
	 * Restore settings saved by `saveConfig()`. Unknown, missing or out-of-range
	 * values are ignored so stale or corrupted storage can't break the UI.
	 */
	loadConfig(): void {
		let saved: unknown;
		try {
			const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
			if (!raw) return;
			saved = JSON.parse(raw);
		} catch {
			return;
		}
		if (typeof saved !== 'object' || saved === null) return;
		const data = saved as Record<string, unknown>;

		for (const key of Object.keys(NUMERIC_LIMITS) as NumericKey[]) {
			const value = data[key];
			const [min, max] = NUMERIC_LIMITS[key];
			if (typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max) {
				this[key] = value;
			}
		}
		for (const key of BOOLEAN_KEYS) {
			const value = data[key];
			if (typeof value === 'boolean') this[key] = value;
		}
	}

	saveConfig(): void {
		try {
			localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(this.config));
		} catch {
			/* storage unavailable (private mode, quota) — ignore */
		}
	}

	get isRunning(): boolean {
		return this.phase !== 'idle';
	}

	/** Round duration 0 = continuous click until Stop (no breaks / rounds). */
	get isContinuous(): boolean {
		return this.workSeconds === 0;
	}

	/** Tempo used for scheduling and display; grows with round when increase is set. */
	get effectiveBpm(): number {
		if (this.currentRound < 1) return this.bpm;
		const roundsAhead = this.currentRound - 1;
		return Math.min(300, Math.max(30, this.bpm + roundsAhead * this.bpmIncreasePerRound));
	}

	start(): void {
		if (this.phase !== 'idle') return;
		if (typeof window === 'undefined') return;
		this.#ctx ??= new AudioContext();
		void this.#ctx.resume();
		this.currentRound = 1;
		this.#uiInterval = setInterval(() => this.#uiTick(), 50);
		this.#startWorkPhase();
	}

	stop(): void {
		this.#clearTimers();
		this.phase = 'idle';
		this.currentRound = 0;
		this.currentBeat = 0;
		this.inGapSilence = false;
		this.phaseRemainingMs = 0;
		this.phaseTotalMs = 0;
		this.#queuedBeats = [];
	}

	toggle(): void {
		if (this.phase === 'idle') this.start();
		else this.stop();
	}

	#startWorkPhase(): void {
		const ctx = this.#ctx;
		if (!ctx) return;
		this.phase = 'work';
		this.currentBeat = 0;
		this.inGapSilence = false;
		this.#beatCounter = 0;
		this.#queuedBeats = [];

		const startOffset = 0.1;
		this.#nextBeatTime = ctx.currentTime + startOffset;
		this.#scheduleInterval = setInterval(() => this.#scheduler(), 25);

		if (this.isContinuous) {
			this.#phaseEndsAtCtx = Number.POSITIVE_INFINITY;
			this.#phaseStartedAtPerf = performance.now();
			this.phaseTotalMs = 0;
			this.phaseRemainingMs = 0;
			return;
		}

		this.#phaseEndsAtCtx = ctx.currentTime + this.workSeconds + startOffset;
		this.#phaseEndsAtPerf = performance.now() + this.workSeconds * 1000;
		this.#phaseStartedAtPerf = performance.now();
		this.phaseTotalMs = this.workSeconds * 1000;
		this.phaseRemainingMs = this.workSeconds * 1000;
		this.#phaseTimeout = setTimeout(() => this.#endWorkPhase(), this.workSeconds * 1000);
	}

	#endWorkPhase(): void {
		if (this.#scheduleInterval) clearInterval(this.#scheduleInterval);
		this.#scheduleInterval = null;
		this.currentBeat = 0;
		this.inGapSilence = false;
		this.#queuedBeats = [];

		const isLast = !this.infiniteRounds && this.currentRound >= this.totalRounds;
		if (isLast) {
			this.stop();
			return;
		}
		if (this.breakSeconds > 0) {
			this.#startBreakPhase();
		} else {
			this.currentRound += 1;
			this.#startWorkPhase();
		}
	}

	#startBreakPhase(): void {
		this.phase = 'break';
		this.currentBeat = 0;
		this.#phaseEndsAtPerf = performance.now() + this.breakSeconds * 1000;
		this.#phaseStartedAtPerf = performance.now();
		this.phaseTotalMs = this.breakSeconds * 1000;
		this.phaseRemainingMs = this.breakSeconds * 1000;
		this.#phaseTimeout = setTimeout(() => this.#endBreakPhase(), this.breakSeconds * 1000);
	}

	#endBreakPhase(): void {
		this.currentRound += 1;
		this.#startWorkPhase();
	}

	/** Whether beat index `n` (0-based from phase start) should sound. */
	#isAudibleBeat(n: number): boolean {
		if (!this.gapClickEnabled) return true;
		const audible = Math.max(1, this.gapClickAudibleBars) * this.beatsPerMeasure;
		const silent = Math.max(1, this.gapClickSilentBars) * this.beatsPerMeasure;
		const cycle = audible + silent;
		return n % cycle < audible;
	}

	#scheduler(): void {
		const ctx = this.#ctx;
		if (!ctx) return;
		const lookaheadHorizon = ctx.currentTime + 0.1;
		while (this.#nextBeatTime < lookaheadHorizon) {
			if (this.#nextBeatTime >= this.#phaseEndsAtCtx) break;
			const beatInMeasure = (this.#beatCounter % this.beatsPerMeasure) + 1;
			const silent = !this.#isAudibleBeat(this.#beatCounter);
			if (!silent) {
				const accent = this.accentFirstBeat && beatInMeasure === 1;
				this.#scheduleClick(this.#nextBeatTime, accent);
			}
			this.#queuedBeats.push({ beatInMeasure, ctxTime: this.#nextBeatTime, silent });
			this.#nextBeatTime += 60 / this.effectiveBpm;
			this.#beatCounter += 1;
		}
	}

	#scheduleClick(when: number, accent: boolean): void {
		const ctx = this.#ctx;
		if (!ctx) return;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = 'square';
		osc.frequency.value = accent ? 1500 : 900;
		gain.gain.setValueAtTime(0, when);
		gain.gain.linearRampToValueAtTime(accent ? 0.5 : 0.3, when + 0.001);
		gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
		osc.connect(gain).connect(ctx.destination);
		osc.start(when);
		osc.stop(when + 0.06);
	}

	#uiTick(): void {
		const ctx = this.#ctx;
		if (!ctx) return;
		while (this.#queuedBeats.length > 0 && this.#queuedBeats[0].ctxTime <= ctx.currentTime) {
			const beat = this.#queuedBeats.shift();
			if (beat) {
				this.currentBeat = beat.beatInMeasure;
				this.inGapSilence = beat.silent;
			}
		}
		if (this.isContinuous && this.phase === 'work') {
			// Elapsed time (counting up); reused by the status display.
			this.phaseRemainingMs = Math.max(0, performance.now() - this.#phaseStartedAtPerf);
		} else {
			this.phaseRemainingMs = Math.max(0, this.#phaseEndsAtPerf - performance.now());
		}
	}

	#clearTimers(): void {
		if (this.#scheduleInterval) clearInterval(this.#scheduleInterval);
		if (this.#uiInterval) clearInterval(this.#uiInterval);
		if (this.#phaseTimeout) clearTimeout(this.#phaseTimeout);
		this.#scheduleInterval = null;
		this.#uiInterval = null;
		this.#phaseTimeout = null;
	}
}
