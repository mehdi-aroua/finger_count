export type Lang = 'en' | 'fr' | 'es' | 'de' | 'ar';

export type LangMeta = {
  code: Lang;
  name: string; // native name
  flag: string;
  tts: string; // BCP-47 tag for speech
  rtl?: boolean;
  femaleHints: string[]; // voice name/id fragments that are female voices
  maleHints: string[];
};

export const LANGS: LangMeta[] = [
  {
    code: 'en',
    name: 'English',
    flag: '🇬🇧',
    tts: 'en-US',
    femaleHints: ['samantha', 'karen', 'moira', 'tessa', 'fiona', 'victoria', 'ava', 'allison', 'susan', 'zoe', 'sfg', 'iob', 'tpc', 'tpf', 'female'],
    maleHints: ['alex', 'daniel', 'fred', 'tom', 'aaron', 'arthur', 'oliver', 'iom', 'tpd', 'male'],
  },
  {
    code: 'fr',
    name: 'Français',
    flag: '🇫🇷',
    tts: 'fr-FR',
    femaleHints: ['amélie', 'amelie', 'audrey', 'aurélie', 'aurelie', 'marie', 'julie', 'frc', 'frb', 'fra', 'vlf', 'female'],
    maleHints: ['thomas', 'daniel', 'nicolas', 'frd', 'male'],
  },
  {
    code: 'es',
    name: 'Español',
    flag: '🇪🇸',
    tts: 'es-ES',
    femaleHints: ['monica', 'mónica', 'paulina', 'marisol', 'esa', 'esc', 'female'],
    maleHints: ['jorge', 'juan', 'diego', 'esd', 'esf', 'male'],
  },
  {
    code: 'de',
    name: 'Deutsch',
    flag: '🇩🇪',
    tts: 'de-DE',
    femaleHints: ['anna', 'petra', 'helena', 'deb', 'dea', 'nfh', 'female'],
    maleHints: ['markus', 'martin', 'yannick', 'deg', 'male'],
  },
  {
    code: 'ar',
    name: 'العربية',
    flag: '🇸🇦',
    tts: 'ar-SA',
    rtl: true,
    femaleHints: ['laila', 'mariam', 'arc', 'female'],
    maleHints: ['maged', 'majed', 'tarik', 'ard', 'arz', 'male'],
  },
];

export const langMeta = (l: Lang) => LANGS.find((x) => x.code === l)!;

export type Strings = {
  appTitle: [string, string]; // two parts, second is highlighted
  tagline: string;
  greet: string;
  greetBack: (stars: number) => string;
  play: string;
  playSub: string;
  challenges: string;
  challengesSub: string;
  settings: string;
  languageQuestion: string;
  languageHint: string;
  done: string;
  numberWords: string[];
  fingers: (n: number) => string; // "three fingers" as used after "show me"
  showMe: string; // short display label
  showMeSpeech: (n: number) => string;
  showYourFingers: string;
  freeTitle: string;
  found: (n: number, total: number) => string;
  allFound: string;
  cheers: string[];
  praise: string[];
  loading: string;
  oops: string;
  cameraNeeded: string;
  modelFailed: string;
  retry: string;
  letsPlay: string;
  allowCamera: string;
  openCamera: string;
  flipCamera: string;
  back: string;
  stars: (n: number) => string;
  level: (n: number) => string;
  locked: string;
  looking: string;
  iSee: (n: number) => string;
  bravo: string;
  hint: (counting: string) => string;
  replayInstruction: string;
  levelWon: (stars: number) => string;
  levelWonSpeech: (stars: number) => string;
  again: string;
  nextLevel: string;
  home: string;
  howMany: string;
  howManySpeech: string;
  listen: string;
  after: (a: number) => string;
  afterSpeech: (a: number) => string;
  plus: (a: number, b: number) => string;
  minus: (a: number, b: number) => string;
  allLevels: string;
};

const EN: Strings = {
  appTitle: ['Magic', 'Fingers'],
  tagline: 'Show me your fingers, I’ll guess the number!',
  greet: 'Hi! I’m Lili! Let’s count together!',
  greetBack: (s) => `Wow, you have ${s} star${s > 1 ? 's' : ''}! Let’s play again!`,
  play: 'Play',
  playSub: 'I count your fingers',
  challenges: 'Challenges',
  challengesSub: '20 levels to win',
  settings: 'Settings',
  languageQuestion: 'Which language do you want to count in?',
  languageHint: 'Tap a flag. Lili will talk in that language!',
  done: 'Let’s go!',
  numberWords: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
  fingers: (n) => (n === 1 ? 'one finger' : `${EN.numberWords[n]} fingers`),
  showMe: 'Show me',
  showMeSpeech: (n) => `Show me ${EN.fingers(n)}!`,
  showYourFingers: 'Show me your fingers!',
  freeTitle: 'I count!',
  found: (n, t) => `Numbers found: ${n} / ${t}`,
  allFound: 'Yay! You found all the numbers! You are a math superstar!',
  cheers: ['Yay!', 'Super!', 'Woohoo!', 'Great job!', 'Awesome!'],
  praise: ['Amazing!', 'Yay, you did it!', 'Super star!', 'Fantastic!', 'Woohoo! Great job!', 'You’re so smart!', 'High five!', 'Brilliant!'],
  loading: 'Putting on my magic glasses…',
  oops: 'Oops!',
  cameraNeeded: 'I need the camera to see your fingers.',
  modelFailed: 'I can’t load my magic glasses. Check the internet!',
  retry: 'Try again',
  letsPlay: 'Shall we play?',
  allowCamera: 'Allow the camera so I can see your fingers!',
  openCamera: 'Open camera',
  flipCamera: 'Switch camera',
  back: 'Back',
  stars: (n) => `${n} stars`,
  level: (n) => `Level ${n}`,
  locked: 'Locked',
  looking: 'Looking…',
  iSee: (n) => `I see ${n}`,
  bravo: 'Yay!',
  hint: (c) => `Almost! Count with me: ${c}!`,
  replayInstruction: 'Hear it again',
  levelWon: (s) => `You won ${s} star${s > 1 ? 's' : ''}!`,
  levelWonSpeech: (s) => `Woohoo! You won ${s} star${s > 1 ? 's' : ''}! You’re learning so fast!`,
  again: 'Play again',
  nextLevel: 'Next level',
  home: 'Home',
  howMany: 'How many?',
  howManySpeech: 'How many can you see? Show me with your fingers!',
  listen: 'Listen!',
  after: (a) => `What comes after ${a}?`,
  afterSpeech: (a) => `What number comes after ${EN.numberWords[a]}?`,
  plus: (a, b) => `${EN.numberWords[a]} plus ${EN.numberWords[b]}?`,
  minus: (a, b) => `${EN.numberWords[a]} take away ${EN.numberWords[b]}?`,
  allLevels: 'All 20 levels done! You are a champion!',
};

const FR: Strings = {
  appTitle: ['Doigts', 'Magiques'],
  tagline: 'Montre tes doigts, je devine le nombre !',
  greet: 'Coucou ! Je suis Lili ! On compte ensemble ?',
  greetBack: (s) => `Waouh, tu as ${s} étoile${s > 1 ? 's' : ''} ! On rejoue ?`,
  play: 'Jouer',
  playSub: 'Je compte tes doigts',
  challenges: 'Défis',
  challengesSub: '20 niveaux à gagner',
  settings: 'Réglages',
  languageQuestion: 'Dans quelle langue veux-tu compter ?',
  languageHint: 'Touche un drapeau. Lili parlera cette langue !',
  done: 'C’est parti !',
  numberWords: ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'],
  fingers: (n) => (n <= 1 ? `${FR.numberWords[n]} doigt` : `${FR.numberWords[n]} doigts`),
  showMe: 'Montre-moi',
  showMeSpeech: (n) => `Montre-moi ${FR.fingers(n)} !`,
  showYourFingers: 'Montre-moi tes doigts !',
  freeTitle: 'Je compte !',
  found: (n, t) => `Nombres trouvés : ${n} / ${t}`,
  allFound: 'Youpi ! Tu as trouvé tous les nombres ! Tu es une star des maths !',
  cheers: ['Youpi !', 'Super !', 'Bravo !', 'Hourra !', 'Génial !'],
  praise: ['Bravo !', 'Youpi, tu as réussi !', 'Super star !', 'Génial !', 'Trop fort !', 'Tu es trop forte !', 'Tape m’en cinq !', 'Magnifique !'],
  loading: 'Je mets mes lunettes magiques…',
  oops: 'Oups !',
  cameraNeeded: 'J’ai besoin de la caméra pour voir tes doigts.',
  modelFailed: 'Je n’arrive pas à charger mes lunettes magiques. Vérifie internet !',
  retry: 'Réessayer',
  letsPlay: 'On joue ?',
  allowCamera: 'Autorise la caméra pour que je voie tes doigts !',
  openCamera: 'Ouvrir la caméra',
  flipCamera: 'Changer de caméra',
  back: 'Retour',
  stars: (n) => `${n} étoiles`,
  level: (n) => `Niveau ${n}`,
  locked: 'Verrouillé',
  looking: 'Je regarde…',
  iSee: (n) => `Je vois ${n}`,
  bravo: 'Bravo !',
  hint: (c) => `Presque ! Compte avec moi : ${c} !`,
  replayInstruction: 'Réécouter',
  levelWon: (s) => `Tu as gagné ${s} étoile${s > 1 ? 's' : ''} !`,
  levelWonSpeech: (s) => `Youpi ! Tu as gagné ${s} étoile${s > 1 ? 's' : ''} ! Tu apprends super vite !`,
  again: 'Rejouer',
  nextLevel: 'Niveau suivant',
  home: 'Accueil',
  howMany: 'Combien ?',
  howManySpeech: 'Combien tu en vois ? Montre-moi avec tes doigts !',
  listen: 'Écoute !',
  after: (a) => `Qui vient après ${a} ?`,
  afterSpeech: (a) => `Quel nombre vient après ${FR.numberWords[a]} ?`,
  plus: (a, b) => `${FR.numberWords[a]} plus ${FR.numberWords[b]} ?`,
  minus: (a, b) => `${FR.numberWords[a]} moins ${FR.numberWords[b]} ?`,
  allLevels: 'Les 20 niveaux sont gagnés ! Tu es une championne !',
};

const ES: Strings = {
  appTitle: ['Dedos', 'Mágicos'],
  tagline: '¡Muéstrame tus dedos y adivino el número!',
  greet: '¡Hola! ¡Soy Lili! ¿Contamos juntos?',
  greetBack: (s) => `¡Guau, tienes ${s} estrella${s > 1 ? 's' : ''}! ¿Jugamos otra vez?`,
  play: 'Jugar',
  playSub: 'Cuento tus dedos',
  challenges: 'Retos',
  challengesSub: '20 niveles para ganar',
  settings: 'Ajustes',
  languageQuestion: '¿En qué idioma quieres contar?',
  languageHint: 'Toca una bandera. ¡Lili hablará en ese idioma!',
  done: '¡Vamos!',
  numberWords: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'],
  fingers: (n) => (n === 1 ? 'un dedo' : `${ES.numberWords[n]} dedos`),
  showMe: 'Muéstrame',
  showMeSpeech: (n) => `¡Muéstrame ${ES.fingers(n)}!`,
  showYourFingers: '¡Muéstrame tus dedos!',
  freeTitle: '¡Yo cuento!',
  found: (n, t) => `Números encontrados: ${n} / ${t}`,
  allFound: '¡Bravo! ¡Encontraste todos los números! ¡Eres una estrella de las mates!',
  cheers: ['¡Bien!', '¡Súper!', '¡Bravo!', '¡Genial!', '¡Yupi!'],
  praise: ['¡Increíble!', '¡Bien hecho!', '¡Súper estrella!', '¡Fantástico!', '¡Yupi, lo lograste!', '¡Qué lista eres!', '¡Choca esos cinco!', '¡Genial!'],
  loading: 'Me pongo mis gafas mágicas…',
  oops: '¡Uy!',
  cameraNeeded: 'Necesito la cámara para ver tus dedos.',
  modelFailed: 'No puedo cargar mis gafas mágicas. ¡Revisa internet!',
  retry: 'Reintentar',
  letsPlay: '¿Jugamos?',
  allowCamera: '¡Permite la cámara para que vea tus dedos!',
  openCamera: 'Abrir cámara',
  flipCamera: 'Cambiar cámara',
  back: 'Atrás',
  stars: (n) => `${n} estrellas`,
  level: (n) => `Nivel ${n}`,
  locked: 'Bloqueado',
  looking: 'Mirando…',
  iSee: (n) => `Veo ${n}`,
  bravo: '¡Bravo!',
  hint: (c) => `¡Casi! Cuenta conmigo: ¡${c}!`,
  replayInstruction: 'Escuchar otra vez',
  levelWon: (s) => `¡Ganaste ${s} estrella${s > 1 ? 's' : ''}!`,
  levelWonSpeech: (s) => `¡Yupi! ¡Ganaste ${s} estrella${s > 1 ? 's' : ''}! ¡Aprendes súper rápido!`,
  again: 'Otra vez',
  nextLevel: 'Siguiente nivel',
  home: 'Inicio',
  howMany: '¿Cuántos?',
  howManySpeech: '¿Cuántos ves? ¡Muéstramelo con tus dedos!',
  listen: '¡Escucha!',
  after: (a) => `¿Qué viene después del ${a}?`,
  afterSpeech: (a) => `¿Qué número viene después del ${ES.numberWords[a]}?`,
  plus: (a, b) => `¿${ES.numberWords[a]} más ${ES.numberWords[b]}?`,
  minus: (a, b) => `¿${ES.numberWords[a]} menos ${ES.numberWords[b]}?`,
  allLevels: '¡Los 20 niveles completados! ¡Eres una campeona!',
};

const DE: Strings = {
  appTitle: ['Zauber', 'finger'],
  tagline: 'Zeig mir deine Finger, ich rate die Zahl!',
  greet: 'Hallo! Ich bin Lili! Zählen wir zusammen?',
  greetBack: (s) => `Wow, du hast ${s} Stern${s > 1 ? 'e' : ''}! Spielen wir noch mal?`,
  play: 'Spielen',
  playSub: 'Ich zähle deine Finger',
  challenges: 'Aufgaben',
  challengesSub: '20 Level zum Gewinnen',
  settings: 'Einstellungen',
  languageQuestion: 'In welcher Sprache möchtest du zählen?',
  languageHint: 'Tippe auf eine Flagge. Lili spricht dann diese Sprache!',
  done: 'Los geht’s!',
  numberWords: ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'],
  fingers: (n) => (n === 1 ? 'einen Finger' : `${DE.numberWords[n]} Finger`),
  showMe: 'Zeig mir',
  showMeSpeech: (n) => `Zeig mir ${DE.fingers(n)}!`,
  showYourFingers: 'Zeig mir deine Finger!',
  freeTitle: 'Ich zähle!',
  found: (n, t) => `Gefundene Zahlen: ${n} / ${t}`,
  allFound: 'Juhu! Du hast alle Zahlen gefunden! Du bist ein Mathe-Star!',
  cheers: ['Juhu!', 'Super!', 'Toll!', 'Klasse!', 'Hurra!'],
  praise: ['Super!', 'Juhu, geschafft!', 'Du bist ein Star!', 'Fantastisch!', 'Klasse gemacht!', 'Du bist so schlau!', 'Gib mir fünf!', 'Toll!'],
  loading: 'Ich setze meine Zauberbrille auf…',
  oops: 'Hoppla!',
  cameraNeeded: 'Ich brauche die Kamera, um deine Finger zu sehen.',
  modelFailed: 'Ich kann meine Zauberbrille nicht laden. Prüfe das Internet!',
  retry: 'Nochmal',
  letsPlay: 'Spielen wir?',
  allowCamera: 'Erlaube die Kamera, damit ich deine Finger sehe!',
  openCamera: 'Kamera öffnen',
  flipCamera: 'Kamera wechseln',
  back: 'Zurück',
  stars: (n) => `${n} Sterne`,
  level: (n) => `Level ${n}`,
  locked: 'Gesperrt',
  looking: 'Ich schaue…',
  iSee: (n) => `Ich sehe ${n}`,
  bravo: 'Juhu!',
  hint: (c) => `Fast! Zähl mit mir: ${c}!`,
  replayInstruction: 'Nochmal hören',
  levelWon: (s) => `Du hast ${s} Stern${s > 1 ? 'e' : ''} gewonnen!`,
  levelWonSpeech: (s) => `Juhu! Du hast ${s} Stern${s > 1 ? 'e' : ''} gewonnen! Du lernst so schnell!`,
  again: 'Nochmal',
  nextLevel: 'Nächstes Level',
  home: 'Start',
  howMany: 'Wie viele?',
  howManySpeech: 'Wie viele siehst du? Zeig es mir mit deinen Fingern!',
  listen: 'Hör zu!',
  after: (a) => `Was kommt nach ${a}?`,
  afterSpeech: (a) => `Welche Zahl kommt nach ${DE.numberWords[a]}?`,
  plus: (a, b) => `${DE.numberWords[a]} plus ${DE.numberWords[b]}?`,
  minus: (a, b) => `${DE.numberWords[a]} minus ${DE.numberWords[b]}?`,
  allLevels: 'Alle 20 Level geschafft! Du bist ein Champion!',
};

const AR_FINGERS = ['صفر', 'إصبعًا واحدًا', 'إصبعين', 'ثلاثة أصابع', 'أربعة أصابع', 'خمسة أصابع', 'ستة أصابع', 'سبعة أصابع', 'ثمانية أصابع', 'تسعة أصابع', 'عشرة أصابع'];

const AR: Strings = {
  appTitle: ['الأصابع', 'السحرية'],
  tagline: 'أرني أصابعك وسأخمّن الرقم!',
  greet: 'مرحبًا! أنا ليلي! هيا نعدّ معًا!',
  greetBack: (s) => `واو، لديك ${s} نجمة! هيا نلعب مرة أخرى!`,
  play: 'العب',
  playSub: 'أعدّ أصابعك',
  challenges: 'التحديات',
  challengesSub: '٢٠ مستوى للفوز',
  settings: 'الإعدادات',
  languageQuestion: 'بأي لغة تريد أن تعدّ؟',
  languageHint: 'اضغط على علم، وستتكلم ليلي بهذه اللغة!',
  done: 'هيا بنا!',
  numberWords: ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'],
  fingers: (n) => AR_FINGERS[n] ?? String(n),
  showMe: 'أرني',
  showMeSpeech: (n) => `أرني ${AR_FINGERS[n]}!`,
  showYourFingers: 'أرني أصابعك!',
  freeTitle: 'أنا أعدّ!',
  found: (n, t) => `الأرقام التي وجدتها: ${n} / ${t}`,
  allFound: 'رائع! وجدت كل الأرقام! أنت نجم الرياضيات!',
  cheers: ['رائع!', 'ممتاز!', 'أحسنت!', 'يا سلام!', 'برافو!'],
  praise: ['أحسنت!', 'رائع جدًا!', 'أنت نجم!', 'ممتاز!', 'هيه، نجحت!', 'أنت ذكي جدًا!', 'كفّك!', 'مدهش!'],
  loading: 'أضع نظاراتي السحرية…',
  oops: 'أوه!',
  cameraNeeded: 'أحتاج الكاميرا لأرى أصابعك.',
  modelFailed: 'لا أستطيع تحميل نظاراتي السحرية. تحقق من الإنترنت!',
  retry: 'حاول مجددًا',
  letsPlay: 'هل نلعب؟',
  allowCamera: 'اسمح بالكاميرا لأرى أصابعك!',
  openCamera: 'افتح الكاميرا',
  flipCamera: 'بدّل الكاميرا',
  back: 'رجوع',
  stars: (n) => `${n} نجوم`,
  level: (n) => `المستوى ${n}`,
  locked: 'مقفل',
  looking: 'أنظر…',
  iSee: (n) => `أرى ${n}`,
  bravo: 'برافو!',
  hint: (c) => `اقتربت! عدّ معي: ${c}!`,
  replayInstruction: 'استمع مرة أخرى',
  levelWon: (s) => `ربحت ${s} نجوم!`,
  levelWonSpeech: (s) => `هيه! ربحت ${s} نجوم! أنت تتعلم بسرعة كبيرة!`,
  again: 'العب مجددًا',
  nextLevel: 'المستوى التالي',
  home: 'الرئيسية',
  howMany: 'كم عددها؟',
  howManySpeech: 'كم ترى؟ أرني بأصابعك!',
  listen: 'استمع!',
  after: (a) => `ما الرقم بعد ${a}؟`,
  afterSpeech: (a) => `ما الرقم الذي يأتي بعد ${AR.numberWords[a]}؟`,
  plus: (a, b) => `${AR.numberWords[a]} زائد ${AR.numberWords[b]}؟`,
  minus: (a, b) => `${AR.numberWords[a]} ناقص ${AR.numberWords[b]}؟`,
  allLevels: 'أنهيت كل المستويات العشرين! أنت بطل!',
};

export const STRINGS: Record<Lang, Strings> = { en: EN, fr: FR, es: ES, de: DE, ar: AR };

export function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function randomFrom<T>(list: readonly T[], avoid?: T): T {
  if (list.length < 2) return list[0];
  let pick = list[Math.floor(Math.random() * list.length)];
  while (pick === avoid) pick = list[Math.floor(Math.random() * list.length)];
  return pick;
}
