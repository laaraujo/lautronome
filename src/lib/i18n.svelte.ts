export type Lang = 'en' | 'es' | 'fr' | 'pt' | 'zh' | 'hi';

const STORAGE_KEY = 'lang';

const dictionaries = {
	en: {
		page_title: 'Lautronome — metronome & timer',
		meta_description: 'A metronome with a built-in interval timer',
		subtitle: 'A metronome with a built-in interval timer',
		ready: 'Ready',
		round: 'Round',
		breakPhase: 'Break',
		bpm: 'BPM',
		round_x_of_y: (current: number | string, total: string) => `Round ${current} / ${total}`,
		settings: 'Settings',
		tempo: 'Tempo (BPM)',
		bpm_increase_per_round: 'BPM increase per round',
		beats_per_measure: 'Beats per measure',
		accent_first_beat: 'Accent first beat',
		gap_click: 'Gap click',
		gap_click_hint: 'Click for some bars, then silence — keep time yourself',
		gap_audible_bars: 'Audible bars',
		gap_silent_bars: 'Silent bars',
		gap_audible: 'Clicking',
		gap_silent: 'Gap — keep time',
		round_duration: 'Round duration (sec)',
		round_duration_hint: '0 = run until stopped',
		break_duration: 'Break duration (sec)',
		continuous: 'Continuous',
		continuous_running: 'Running',
		number_of_rounds: 'Number of rounds',
		infinite: 'Infinite',
		start: 'Start',
		stop: 'Stop',
		made_by: 'By',
		toggle_dark: 'Toggle dark mode',
		language: 'Language'
	},
	es: {
		page_title: 'Lautronome — metrónomo y temporizador',
		meta_description: 'Un metrónomo con temporizador de intervalos integrado',
		subtitle: 'Un metrónomo con temporizador de intervalos integrado',
		ready: 'Listo',
		round: 'Ronda',
		breakPhase: 'Descanso',
		bpm: 'BPM',
		round_x_of_y: (current: number | string, total: string) => `Ronda ${current} / ${total}`,
		settings: 'Ajustes',
		tempo: 'Tempo (BPM)',
		bpm_increase_per_round: 'Aumento de BPM por ronda',
		beats_per_measure: 'Pulsos por compás',
		accent_first_beat: 'Acentuar primer pulso',
		gap_click: 'Clic con pausa',
		gap_click_hint: 'Clic en unos compases, luego silencio — mantén el tempo tú',
		gap_audible_bars: 'Compases con clic',
		gap_silent_bars: 'Compases en silencio',
		gap_audible: 'Sonando',
		gap_silent: 'Pausa — mantén el tempo',
		round_duration: 'Duración de ronda (s)',
		round_duration_hint: '0 = hasta detener',
		break_duration: 'Duración de descanso (s)',
		continuous: 'Continuo',
		continuous_running: 'En marcha',
		number_of_rounds: 'Número de rondas',
		infinite: 'Infinito',
		start: 'Empezar',
		stop: 'Detener',
		made_by: 'Por',
		toggle_dark: 'Cambiar modo oscuro',
		language: 'Idioma'
	},
	fr: {
		page_title: 'Lautronome — métronome et minuteur',
		meta_description: "Un métronome avec minuteur d'intervalles intégré",
		subtitle: "Un métronome avec minuteur d'intervalles intégré",
		ready: 'Prêt',
		round: 'Round',
		breakPhase: 'Pause',
		bpm: 'BPM',
		round_x_of_y: (current: number | string, total: string) => `Round ${current} / ${total}`,
		settings: 'Paramètres',
		tempo: 'Tempo (BPM)',
		bpm_increase_per_round: 'Augmentation de BPM par round',
		beats_per_measure: 'Pulsations par mesure',
		accent_first_beat: 'Accentuer le premier temps',
		gap_click: 'Clic à trous',
		gap_click_hint: 'Clic sur quelques mesures, puis silence — gardez le tempo',
		gap_audible_bars: 'Mesures audibles',
		gap_silent_bars: 'Mesures silencieuses',
		gap_audible: 'Clic',
		gap_silent: 'Silence — gardez le tempo',
		round_duration: 'Durée du round (s)',
		round_duration_hint: "0 = jusqu'à l'arrêt",
		break_duration: 'Durée de la pause (s)',
		continuous: 'Continu',
		continuous_running: 'En cours',
		number_of_rounds: 'Nombre de rounds',
		infinite: 'Infini',
		start: 'Démarrer',
		stop: 'Arrêter',
		made_by: 'Par',
		toggle_dark: 'Basculer le mode sombre',
		language: 'Langue'
	},
	pt: {
		page_title: 'Lautronome — metrónomo e temporizador',
		meta_description: 'Um metrónomo com temporizador de intervalos integrado',
		subtitle: 'Um metrónomo com temporizador de intervalos integrado',
		ready: 'Pronto',
		round: 'Ronda',
		breakPhase: 'Pausa',
		bpm: 'BPM',
		round_x_of_y: (current: number | string, total: string) => `Ronda ${current} / ${total}`,
		settings: 'Definições',
		tempo: 'Tempo (BPM)',
		bpm_increase_per_round: 'Aumento de BPM por ronda',
		beats_per_measure: 'Batidas por compasso',
		accent_first_beat: 'Acentuar a primeira batida',
		gap_click: 'Clique com pausa',
		gap_click_hint: 'Clique em alguns compassos, depois silêncio — mantenha o tempo',
		gap_audible_bars: 'Compassos audíveis',
		gap_silent_bars: 'Compassos silenciosos',
		gap_audible: 'A clicar',
		gap_silent: 'Pausa — mantenha o tempo',
		round_duration: 'Duração da ronda (s)',
		round_duration_hint: '0 = até parar',
		break_duration: 'Duração da pausa (s)',
		continuous: 'Contínuo',
		continuous_running: 'A decorrer',
		number_of_rounds: 'Número de rondas',
		infinite: 'Infinito',
		start: 'Iniciar',
		stop: 'Parar',
		made_by: 'Por',
		toggle_dark: 'Alternar modo escuro',
		language: 'Idioma'
	},
	zh: {
		page_title: 'Lautronome — 节拍器与计时器',
		meta_description: '内置间隔计时器的节拍器',
		subtitle: '内置间隔计时器的节拍器',
		ready: '准备',
		round: '回合',
		breakPhase: '休息',
		bpm: 'BPM',
		round_x_of_y: (current: number | string, total: string) => `第 ${current} / ${total} 回合`,
		settings: '设置',
		tempo: '速度 (BPM)',
		bpm_increase_per_round: '每回合 BPM 增加',
		beats_per_measure: '每小节拍数',
		accent_first_beat: '强调第一拍',
		gap_click: '间歇节拍',
		gap_click_hint: '响几小节后静音——自己保持速度',
		gap_audible_bars: '有声小节',
		gap_silent_bars: '静音小节',
		gap_audible: '节拍中',
		gap_silent: '间歇——保持速度',
		round_duration: '回合时长（秒）',
		round_duration_hint: '0 = 一直运行直到停止',
		break_duration: '休息时长（秒）',
		continuous: '连续',
		continuous_running: '运行中',
		number_of_rounds: '回合数',
		infinite: '无限',
		start: '开始',
		stop: '停止',
		made_by: '作者',
		toggle_dark: '切换深色模式',
		language: '语言'
	},
	hi: {
		page_title: 'Lautronome — मेट्रोनोम और टाइमर',
		meta_description: 'अंतराल टाइमर के साथ मेट्रोनोम',
		subtitle: 'अंतराल टाइमर के साथ मेट्रोनोम',
		ready: 'तैयार',
		round: 'राउंड',
		breakPhase: 'विराम',
		bpm: 'BPM',
		round_x_of_y: (current: number | string, total: string) => `राउंड ${current} / ${total}`,
		settings: 'सेटिंग्स',
		tempo: 'टेम्पो (BPM)',
		bpm_increase_per_round: 'प्रति राउंड BPM वृद्धि',
		beats_per_measure: 'प्रति माप बीट्स',
		accent_first_beat: 'पहली बीट पर ज़ोर',
		gap_click: 'गैप क्लिक',
		gap_click_hint: 'कुछ बार क्लिक, फिर मौन — खुद टेम्पो रखें',
		gap_audible_bars: 'सुनने योग्य बार',
		gap_silent_bars: 'मौन बार',
		gap_audible: 'क्लिक हो रहा है',
		gap_silent: 'गैप — टेम्पो रखें',
		round_duration: 'राउंड अवधि (सेकंड)',
		round_duration_hint: '0 = रोकने तक चलाएँ',
		break_duration: 'विराम अवधि (सेकंड)',
		continuous: 'निरंतर',
		continuous_running: 'चल रहा है',
		number_of_rounds: 'राउंड की संख्या',
		infinite: 'अनंत',
		start: 'शुरू',
		stop: 'रोकें',
		made_by: 'द्वारा',
		toggle_dark: 'डार्क मोड बदलें',
		language: 'भाषा'
	}
} as const satisfies Record<Lang, Record<string, unknown>>;

export type Dict = (typeof dictionaries)[Lang];

const supportedLangs = Object.keys(dictionaries) as Lang[];

function detectFromBrowser(): Lang | null {
	if (typeof navigator === 'undefined') return null;
	const tags = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
	for (const tag of tags) {
		const code = tag.toLowerCase().split('-')[0];
		const match = supportedLangs.find((l) => l === code);
		if (match) return match;
	}
	return null;
}

class I18n {
	/**
	 * Default language is 'en' so server-prerendered HTML matches the initial
	 * client render (no hydration mismatch). The actual user preference is
	 * applied in `init()` which runs after mount.
	 */
	lang = $state<Lang>('en');
	dict: Dict = $derived(dictionaries[this.lang]);

	init(): void {
		if (typeof document === 'undefined') return;
		let detected: Lang = 'en';
		try {
			const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
			if (saved && saved in dictionaries) {
				detected = saved;
			} else {
				detected = detectFromBrowser() ?? 'en';
			}
		} catch {
			/* ignore */
		}
		if (detected !== this.lang) {
			this.lang = detected;
		}
		document.documentElement.setAttribute('lang', detected);
	}

	set(lang: Lang): void {
		this.lang = lang;
		try {
			localStorage.setItem(STORAGE_KEY, lang);
		} catch {
			/* ignore */
		}
		if (typeof document !== 'undefined') {
			document.documentElement.setAttribute('lang', lang);
		}
	}
}

export const i18n = new I18n();
