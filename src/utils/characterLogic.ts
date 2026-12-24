import { ExerciseType } from '../types/course';

export type CharacterId =
  | 'panda'
  | 'orso'
  | 'sofia'
  | 'marco'
  | 'nonna'
  | 'luca'
  | 'gatto'
  | 'chiara'
  | 'stilgar'
  | 'fennec'
  | 'valeria'
  | 'dalia'
  | 'falcon'
  | 'bram';

export type CharacterMood =
  | 'idle'
  | 'reading'
  | 'speaking'
  | 'thinking'
  | 'happy'
  | 'sad';

export const CHARACTER_IDS: readonly CharacterId[] = [
  'sofia',
  'orso',
  'panda',
  'marco',
  'nonna',
  'luca',
  'gatto',
  'chiara',
  'stilgar',
  'fennec',
  'valeria',
  'dalia',
  'falcon',
  'bram',
] as const;

export const THINKING_IDLE_DELAY_MS = 7000;

export interface CharacterMoodContext {
  isSpeakingAudio: boolean;
  isThinkingIdle: boolean;
  feedbackCorrect: boolean | null;
  isReadingExercise?: boolean;
  isRecording?: boolean;
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministically picks one of the 14 cast characters for a given exercise
 * so every screen feels distinct yet stays consistent during retries/rerenders.
 */
export function pickCharacterForExercise(
  exerciseId: string,
  exerciseType?: ExerciseType
): CharacterId {
  if (!exerciseId) {
    return 'panda';
  }
  if (exerciseType === 'speaking') {
    const speakingCast: readonly CharacterId[] = [
      'marco',
      'sofia',
      'luca',
      'chiara',
      'nonna',
      'stilgar',
      'valeria',
      'dalia',
      'bram',
      'panda',
    ];
    return speakingCast[hashSeed(exerciseId) % speakingCast.length];
  }
  if (exerciseType === 'listening-choice' || exerciseType === 'listening-bank') {
    const audioCast: readonly CharacterId[] = [
      'orso',
      'nonna',
      'gatto',
      'fennec',
      'falcon',
      'sofia',
      'marco',
      'stilgar',
      'valeria',
      'dalia',
      'bram',
      'luca',
      'chiara',
      'panda',
    ];
    return audioCast[hashSeed(exerciseId) % audioCast.length];
  }
  return CHARACTER_IDS[hashSeed(exerciseId) % CHARACTER_IDS.length];
}

/**
 * Maps Italian story speaker labels to fitting cast characters across the 14-member roster.
 */
export function pickCharacterForSpeaker(speaker?: string): CharacterId {
  const normalized = (speaker ?? '').trim().toLowerCase();
  if (!normalized || normalized.includes('narrator')) {
    return 'panda';
  }
  if (
    normalized.includes('marco') ||
    normalized.includes('barista') ||
    normalized.includes('venditore') ||
    normalized.includes('bałwan')
  ) {
    return 'marco';
  }
  if (
    normalized.includes('lorenzo') ||
    normalized.includes('matteo') ||
    normalized.includes('luca') ||
    normalized.includes('pies')
  ) {
    return 'luca';
  }
  if (
    normalized.includes('sofia') ||
    normalized.includes('direttrice') ||
    normalized.includes('sprzedawczyni') ||
    normalized.includes('królik')
  ) {
    return 'sofia';
  }
  if (
    normalized.includes('elena') ||
    normalized.includes('giulia') ||
    normalized.includes('chiara') ||
    normalized.includes('candidata') ||
    normalized.includes('pingwin')
  ) {
    return 'chiara';
  }
  if (
    normalized.includes('dalia') ||
    normalized.includes('cameriere') ||
    normalized.includes('host') ||
    normalized.includes('żab')
  ) {
    return 'dalia';
  }
  if (
    normalized.includes('bram') ||
    normalized.includes('capotreno') ||
    normalized.includes('padrone') ||
    normalized.includes('bóbr')
  ) {
    return 'bram';
  }
  if (
    normalized.includes('falcon') ||
    normalized.includes('pilota') ||
    normalized.includes('sokół')
  ) {
    return 'falcon';
  }
  if (
    normalized.includes('valeria') ||
    normalized.includes('professoressa') ||
    normalized.includes('dottoressa') ||
    normalized.includes('sowa')
  ) {
    return 'valeria';
  }
  if (
    normalized.includes('stilgar') ||
    normalized.includes('guida') ||
    normalized.includes('capo') ||
    normalized.includes('wilk')
  ) {
    return 'stilgar';
  }
  if (
    normalized.includes('nonna') ||
    normalized.includes('babcia') ||
    normalized.includes('owca') ||
    normalized.includes('rosa')
  ) {
    return 'nonna';
  }
  if (normalized === 'ty' || normalized.includes('kamil') || normalized.includes('miś') || normalized.includes('bruno')) {
    return 'orso';
  }
  return CHARACTER_IDS[hashSeed(normalized) % CHARACTER_IDS.length];
}

/**
 * Resolves the character's current expressive mood from live interaction state.
 * Priority: answer feedback > active TTS speaking > mic recording > idle thinking > reading > idle.
 */
export function resolveCharacterMood(ctx: CharacterMoodContext): CharacterMood {
  if (ctx.feedbackCorrect === true) {
    return 'happy';
  }
  if (ctx.feedbackCorrect === false) {
    return 'sad';
  }
  if (ctx.isSpeakingAudio) {
    return 'speaking';
  }
  if (ctx.isRecording) {
    return 'reading';
  }
  if (ctx.isThinkingIdle) {
    return 'thinking';
  }
  if (ctx.isReadingExercise) {
    return 'reading';
  }
  return 'idle';
}

export function getCharacterDisplayName(characterId: CharacterId): string {
  switch (characterId) {
    case 'panda':
      return 'Panda Bambù';
    case 'orso':
      return 'Miś Bruno';
    case 'sofia':
      return 'Królik Sofia';
    case 'marco':
      return 'Bałwan Marco';
    case 'nonna':
      return 'Owca Rosa';
    case 'luca':
      return 'Piesek Luca';
    case 'gatto':
      return 'Kot Leo';
    case 'chiara':
      return 'Pingwin Chiara';
    case 'stilgar':
      return 'Wilk Stilgar';
    case 'fennec':
      return 'Lis Pustyni';
    case 'valeria':
      return 'Sowa Valeria';
    case 'dalia':
      return 'Żabka Dalia';
    case 'falcon':
      return 'Sokół Atreidesów';
    case 'bram':
      return 'Bóbr Bram';
  }
}

export function getCharacterAriaMoodLabel(mood: CharacterMood): string {
  switch (mood) {
    case 'happy':
      return 'uśmiecha się i świętuje dobrą odpowiedź';
    case 'sad':
      return 'robi zmartwioną minę po błędzie';
    case 'thinking':
      return 'drapie się po głowie i zastanawia';
    case 'speaking':
      return 'czyta włoską frazę na głos';
    case 'reading':
      return 'uważnie czyta zadanie';
    case 'idle':
      return 'czeka na Twoją odpowiedź';
  }
}

export interface CharacterDuneProfile {
  roleLabel: string;
  accentHex: string;
  accentTextClass: string;
}

export function getCharacterDuneProfile(
  characterId: CharacterId,
  isLegendary = false
): CharacterDuneProfile {
  if (isLegendary) {
    return {
      roleLabel: 'Próba Przyprawy',
      accentHex: '#D97706',
      accentTextClass: 'text-[#B45309] dark:text-[#FBBF24]',
    };
  }
  switch (characterId) {
    case 'panda':
      return {
        roleLabel: 'Przewodnik Oazy',
        accentHex: '#15803D',
        accentTextClass: 'text-[#15803D] dark:text-[#34D399]',
      };
    case 'sofia':
      return {
        roleLabel: 'Nawigatorka',
        accentHex: '#C2621A',
        accentTextClass: 'text-[#C2621A] dark:text-[#F59E0B]',
      };
    case 'orso':
      return {
        roleLabel: 'Strażnik Wydm',
        accentHex: '#0284C7',
        accentTextClass: 'text-[#0284C7] dark:text-[#38BDF8]',
      };
    case 'marco':
      return {
        roleLabel: 'Kupiec z Arrakeen',
        accentHex: '#B45309',
        accentTextClass: 'text-[#B45309] dark:text-[#FBBF24]',
      };
    case 'nonna':
      return {
        roleLabel: 'Mistrzyni Słów',
        accentHex: '#9333EA',
        accentTextClass: 'text-[#7E22CE] dark:text-[#C084FC]',
      };
    case 'luca':
      return {
        roleLabel: 'Zwiadowca',
        accentHex: '#C2410C',
        accentTextClass: 'text-[#C2410C] dark:text-[#FB923C]',
      };
    case 'gatto':
      return {
        roleLabel: 'Cień Pustyni',
        accentHex: '#D97706',
        accentTextClass: 'text-[#B45309] dark:text-[#FCD34D]',
      };
    case 'chiara':
      return {
        roleLabel: 'Kronikarka',
        accentHex: '#0F766E',
        accentTextClass: 'text-[#0F766E] dark:text-[#2DD4BF]',
      };
    case 'stilgar':
      return {
        roleLabel: 'Mistrz Sietch',
        accentHex: '#0284C7',
        accentTextClass: 'text-[#0284C7] dark:text-[#38BDF8]',
      };
    case 'fennec':
      return {
        roleLabel: 'Wysłannik Wydm',
        accentHex: '#D97706',
        accentTextClass: 'text-[#B45309] dark:text-[#FBBF24]',
      };
    case 'valeria':
      return {
        roleLabel: 'Astronomka',
        accentHex: '#7E22CE',
        accentTextClass: 'text-[#7E22CE] dark:text-[#C084FC]',
      };
    case 'dalia':
      return {
        roleLabel: 'Mistrzyni Przyprawy',
        accentHex: '#0F766E',
        accentTextClass: 'text-[#0F766E] dark:text-[#2DD4BF]',
      };
    case 'falcon':
      return {
        roleLabel: 'Zwiadowca Nieba',
        accentHex: '#C2621A',
        accentTextClass: 'text-[#C2621A] dark:text-[#F59E0B]',
      };
    case 'bram':
      return {
        roleLabel: 'Budowniczy Sietch',
        accentHex: '#92400E',
        accentTextClass: 'text-[#92400E] dark:text-[#FBBF24]',
      };
  }
}

export function getMoodDuneCue(mood: CharacterMood): string | null {
  switch (mood) {
    case 'thinking':
      return '?';
    case 'speaking':
      return '~';
    default:
      return null;
  }
}

export type SpeechBubbleTextTier = 'short' | 'medium' | 'long-word' | 'sentence';

export interface SpeechBubbleTypography {
  tier: SpeechBubbleTextTier;
  isCentered: boolean;
  isCompactHero: boolean;
  longestWordLength: number;
}

/**
 * Classifies a speech-bubble prompt so mobile typography scales cleanly for
 * short words, long Italian words (e.g. "Buongiorno!", "cinquantacinque"),
 * words paired with trailing emoji, and multi-word sentences without ever
 * overflowing the rounded bubble frame.
 */
export function resolveSpeechBubbleTypography(
  phrase: string | undefined,
  options: {
    isHero?: boolean;
    hasEmoji?: boolean;
    hasSpeaker?: boolean;
    hasChildren?: boolean;
  } = {}
): SpeechBubbleTypography {
  const { isHero = false, hasEmoji = false, hasSpeaker = false, hasChildren = false } = options;
  if (hasChildren || !phrase || !phrase.trim()) {
    return {
      tier: 'sentence',
      isCentered: false,
      isCompactHero: false,
      longestWordLength: 0,
    };
  }

  const trimmed = phrase.trim();
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const longestWordLength = tokens.reduce((max, tok) => Math.max(max, tok.length), 0);
  const wordCount = tokens.length;
  const emojiWeight = hasEmoji ? 3 : 0;
  const speakerWeight = hasSpeaker ? 2 : 0;
  const effectiveLength = trimmed.length + emojiWeight;

  // Multi-word sentence that isn't a tiny greeting/two-word label
  if (wordCount >= 3 || (wordCount >= 2 && trimmed.length > 14)) {
    return {
      tier: longestWordLength >= 13 ? 'long-word' : 'sentence',
      isCentered: false,
      isCompactHero: false,
      longestWordLength,
    };
  }

  // Single very long Italian word (e.g. "Arrivederci!", "cinquantacinque", "supermercato")
  if (longestWordLength >= 12 || (wordCount === 1 && effectiveLength + speakerWeight >= 15)) {
    return {
      tier: 'long-word',
      isCentered: true,
      isCompactHero: isHero,
      longestWordLength,
    };
  }

  // Very short word/greeting (e.g. "Ciao", "acqua", "latte", "Sì!")
  if (effectiveLength <= 8 && longestWordLength <= 6 && !hasSpeaker) {
    return {
      tier: 'short',
      isCentered: true,
      isCompactHero: isHero,
      longestWordLength,
    };
  }

  if (effectiveLength <= 7 && longestWordLength <= 6) {
    return {
      tier: 'short',
      isCentered: true,
      isCompactHero: isHero,
      longestWordLength,
    };
  }

  // Medium words & emoji pairs (e.g. "Buongiorno!", "zucchero" + candy, "cornetto" + croissant)
  return {
    tier: 'medium',
    isCentered: true,
    isCompactHero: isHero,
    longestWordLength,
  };
}
