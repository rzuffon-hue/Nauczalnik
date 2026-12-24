export const TUTORIAL_STORAGE_KEY = 'nauczalnik_tutorial_v1';

export type TutorialPreviewKind =
  | 'welcome'
  | 'course'
  | 'hud'
  | 'quests'
  | 'practice'
  | 'vocab'
  | 'grammar'
  | 'legendary'
  | 'jump';

export type PandaTutorialMood = 'coffee' | 'normal' | 'encourage' | 'celebrate' | 'legendary';

export interface TutorialStep {
  id: TutorialPreviewKind;
  stepNumber: number;
  targetId: string;
  category: string;
  title: string;
  pandaGreeting: string;
  pandaSpeech: string;
  mood: PandaTutorialMood;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    stepNumber: 1,
    targetId: 'hero-banner',
    category: 'Powitanie',
    title: 'Wskakuj! Oprowadzę Cię po ikonach',
    pandaGreeting: 'Ciao! Jestem Panda!',
    pandaSpeech:
      'Oto Twój moduł włoskiego (od Intro do B2), który działa także offline. Kliknij „Dalej”, a przeskoczę po prawdziwych ikonach i wszystko Ci wyjaśnię!',
    mood: 'coffee',
  },
  {
    id: 'course',
    stepNumber: 2,
    targetId: 'hud-course',
    category: 'Kurs i Wynik',
    title: 'Flaga kursu i Twój Wynik',
    pandaGreeting: 'Hop na górę!',
    pandaSpeech:
      'Tutaj sprawdzasz aktywny język, otwierasz katalog kursów oraz obserwujesz swój Wynik Nauczalnika (startujesz od 1,0 i rośniesz z każdą lekcją).',
    mood: 'normal',
  },
  {
    id: 'hud',
    stepNumber: 3,
    targetId: 'hud-stats',
    category: 'Seria, XP i Serca',
    title: 'Płomień, Punkty XP i 5 Serc',
    pandaGreeting: 'Pilnuj tych trzech ikonek!',
    pandaSpeech:
      'Płomień zlicza codzienną serię, gwiazdka zbiera XP do Lig (Brązowa → Rubinowa), a 5 serc to Twoje życia. Kliknij serce, by odzyskać je treningiem!',
    mood: 'encourage',
  },
  {
    id: 'quests',
    stepNumber: 4,
    targetId: 'nav-quests',
    category: 'Dzienne Misje',
    title: 'Codzienne zadania i bonusy',
    pandaGreeting: 'Prezent za regularność!',
    pandaSpeech:
      'Pod ikoną „Misje” codziennie czekają 3 cele (np. czas nauki i idealne lekcje). Gdy zapali się czerwona kropka, odbierz darmowe XP!',
    mood: 'celebrate',
  },
  {
    id: 'practice',
    stepNumber: 5,
    targetId: 'action-practice',
    category: 'Słuch i Mikrofon',
    title: 'Centrum ćwiczeń: Słuch, Wymowa i Pary',
    pandaGreeting: 'Posłuchaj i mów na głos!',
    pandaSpeech:
      'Kliknij „Ćwiczenia”, aby trenować rozumienie ze słuchu (z wolnym tempem), mówienie po włosku do mikrofonu, grę w Pary oraz powtórkę swoich błędów.',
    mood: 'normal',
  },
  {
    id: 'vocab',
    stepNumber: 6,
    targetId: 'action-vocab',
    category: 'Słownik i Fiszki SRS',
    title: 'Twój Słownik i Fiszki SRS',
    pandaGreeting: 'Nic nie zapomnisz!',
    pandaSpeech:
      'Każde słówko z ukończonych lekcji ląduje tutaj. W Fiszkach SRS oceniasz „Trudne”, „Pamiętam” lub „Łatwe”, a ja planuję powtórkę w idealnym momencie.',
    mood: 'normal',
  },
  {
    id: 'grammar',
    stepNumber: 7,
    targetId: 'action-grammar',
    category: 'Gramatyka i Moduły',
    title: 'Ściągawka gramatyczna pod ręką',
    pandaGreeting: 'Szybka podpowiedź!',
    pandaSpeech:
      'Pod tą ikoną zajrzysz do rodzajników i odmian czasowników z przykładami, a przycisk „Moduły” na górnym banerze pozwala przeglądać cały kurs aż do poziomu B2.',
    mood: 'normal',
  },
  {
    id: 'legendary',
    stepNumber: 8,
    targetId: 'path-first-node',
    category: 'Lekcje i Złoty Poziom',
    title: 'Lekcje i Złoty Poziom Legendarny',
    pandaGreeting: 'Zacznij lekcję lub zdobądź koronę!',
    pandaSpeech:
      'Kliknij to kółko, by zacząć lekcję! Po jej ukończeniu odblokujesz tu Złoty Poziom Legendarny (2× XP) — piszesz wtedy z pamięci na pełnej włoskiej klawiaturze ekranowej.',
    mood: 'legendary',
  },
  {
    id: 'jump',
    stepNumber: 9,
    targetId: 'path-jump',
    category: 'Historie, Skrzynie i Przeskok',
    title: 'Historie, skrzynie XP i „Przeskocz tutaj”',
    pandaGreeting: 'Gotowy do startu!',
    pandaSpeech:
      'Na ścieżce spotkasz też historie dialogowe i skrzynki z bonusami. Znasz już podstawy? Kliknij „Przeskocz tutaj” i zdaj szybki test! Samouczek możesz zawsze włączyć ponownie przyciskiem „?”.',
    mood: 'celebrate',
  },
];

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function hasCompletedTutorial(storage?: StorageLike | null): boolean {
  const store = resolveStorage(storage);
  if (!store) return false;
  try {
    return store.getItem(TUTORIAL_STORAGE_KEY) === 'done';
  } catch {
    return false;
  }
}

export function markTutorialCompleted(storage?: StorageLike | null): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.setItem(TUTORIAL_STORAGE_KEY, 'done');
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

export function resetTutorialCompleted(storage?: StorageLike | null): void {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.removeItem(TUTORIAL_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function shouldShowTutorialOnFirstLaunch(params: {
  hasProfile: boolean;
  autostart: boolean;
  hasCompleted: boolean;
  forceTutorialParam?: boolean;
}): boolean {
  if (!params.hasProfile) return false;
  if (params.forceTutorialParam) return true;
  if (params.autostart) return false;
  return !params.hasCompleted;
}

export function clampTutorialStepIndex(index: number, totalSteps: number = TUTORIAL_STEPS.length): number {
  if (totalSteps <= 0) return 0;
  return Math.max(0, Math.min(totalSteps - 1, Math.floor(index)));
}

export interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
  bottom: number;
  right: number;
}

export interface ComicCalloutLayout {
  placement: 'below' | 'above';
  bubbleLeft: number;
  bubbleTop: number;
  bubbleWidth: number;
  tailOffsetX: number;
  pandaOnLeft: boolean;
}

export function computeComicCalloutLayout(
  target: TargetRect | null,
  viewport: { width: number; height: number },
  bubbleHeight: number = 250
): ComicCalloutLayout {
  const isMobile = viewport.width < 640;
  const horizontalMargin = isMobile ? 12 : 16;
  const maxBubbleWidth = isMobile ? viewport.width - 24 : 420;
  const bubbleWidth = Math.max(260, Math.min(maxBubbleWidth, viewport.width - horizontalMargin * 2));

  if (!target) {
    return {
      placement: 'below',
      bubbleLeft: Math.round((viewport.width - bubbleWidth) / 2),
      bubbleTop: Math.max(24, Math.round((viewport.height - bubbleHeight) / 2)),
      bubbleWidth,
      tailOffsetX: Math.round(bubbleWidth / 2),
      pandaOnLeft: true,
    };
  }

  const targetCenterX = target.left + target.width / 2;
  const rawLeft = targetCenterX - bubbleWidth / 2;
  const bubbleLeft = Math.round(
    Math.max(horizontalMargin, Math.min(viewport.width - bubbleWidth - horizontalMargin, rawLeft))
  );

  const tailOffsetX = Math.round(
    Math.max(28, Math.min(bubbleWidth - 28, targetCenterX - bubbleLeft))
  );

  const gap = 14;
  const spaceBelow = viewport.height - target.bottom;
  const spaceAbove = target.top;
  const preferAbove =
    spaceBelow < bubbleHeight + gap + 12 && spaceAbove > spaceBelow;

  const placement: 'below' | 'above' = preferAbove ? 'above' : 'below';

  let bubbleTop: number;
  if (placement === 'below') {
    bubbleTop = Math.round(
      Math.max(16, Math.min(viewport.height - bubbleHeight - 16, target.bottom + gap))
    );
  } else {
    bubbleTop = Math.round(
      Math.max(16, Math.min(viewport.height - bubbleHeight - 16, target.top - bubbleHeight - gap))
    );
  }

  const pandaOnLeft = targetCenterX >= viewport.width * 0.45;

  return {
    placement,
    bubbleLeft,
    bubbleTop,
    bubbleWidth,
    tailOffsetX,
    pandaOnLeft,
  };
}
