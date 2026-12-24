import type { CourseLanguageId, CourseModule } from '../types/course';
import type { CharacterId } from './characterLogic';

export type WordtrisMode = 'target' | 'free';
export type WordtrisDirection = 'pl-to-target' | 'target-to-pl';

export const TARGET_ROWS = 14;
export const TARGET_MAX_LIVES = 3;
export const FREE_COLS = 7;
export const FREE_ROWS = 16;

export interface WordtrisWordEntry {
  word: string; // Display uppercase word (may keep accents like CAFFÈ)
  normalized: string; // ASCII A-Z uppercase for tile matching
  polish: string;
  polishShort: string; // Clean concise Polish label without long parenthetical notes
  polishWord?: string; // Clean single-word Polish uppercase (e.g., KAWA) for reverse mode
  polishNormalized?: string; // ASCII A-Z uppercase for matching (Ł->L, Ą->A, etc.)
  phonetic?: string;
  moduleId: string;
  moduleNumber: number;
}

export interface WordtrisDictEntry {
  display: string;
  polish: string;
  phonetic?: string;
}

export interface WordtrisTargetLevel {
  id: string;
  number: number;
  moduleId: string;
  titlePl: string;
  themePl: string;
  companion: CharacterId;
  xpReward: number;
  words: WordtrisWordEntry[];
}

export interface WordtrisFreeLevel {
  id: string;
  number: number;
  moduleId: string;
  titlePl: string;
  themePl: string;
  companion: CharacterId;
  xpReward: number;
  goalWords: number;
  speedMs: number;
  featuredWords: WordtrisWordEntry[];
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface WordtrisBoardMatch {
  normalized: string;
  display: string;
  polish: string;
  phonetic?: string;
  direction: 'row-ltr' | 'row-rtl' | 'col-ttb' | 'col-btt';
  coords: GridCoord[];
}

export type WordtrisBoard = (string | null)[][];

const COMMON_SHORT_IT: Record<string, { display: string; polish: string }> = {
  UNO: { display: 'UNO', polish: 'jeden' },
  DUE: { display: 'DUE', polish: 'dwa' },
  TRE: { display: 'TRE', polish: 'trzy' },
  BAR: { display: 'BAR', polish: 'bar / kawiarnia' },
  ORA: { display: 'ORA', polish: 'teraz / godzina' },
  PER: { display: 'PER', polish: 'dla / przez' },
  CON: { display: 'CON', polish: 'z' },
  NON: { display: 'NON', polish: 'nie' },
  PIU: { display: 'PIÙ', polish: 'więcej' },
  MIO: { display: 'MIO', polish: 'mój' },
  MIA: { display: 'MIA', polish: 'moja' },
  TUO: { display: 'TUO', polish: 'twój' },
  TUA: { display: 'TUA', polish: 'twoja' },
  SUO: { display: 'SUO', polish: 'jego / jej' },
  SUA: { display: 'SUA', polish: 'jego / jej' },
  NOI: { display: 'NOI', polish: 'my' },
  VOI: { display: 'VOI', polish: 'wy' },
  ZIO: { display: 'ZIO', polish: 'wujek' },
  ZIA: { display: 'ZIA', polish: 'ciocia' },
  VIA: { display: 'VIA', polish: 'ulica / droga' },
  SIA: { display: 'SIA', polish: 'bądź / albo' },
  CHE: { display: 'CHE', polish: 'że / co' },
  CHI: { display: 'CHI', polish: 'kto' },
  DOV: { display: 'DOVE', polish: 'gdzie' },
  SOL: { display: 'SOLE', polish: 'słońce' },
  PAN: { display: 'PANE', polish: 'chleb' },
  VIN: { display: 'VINO', polish: 'wino' },
  APE: { display: 'APE', polish: 'pszczoła' },
  OCA: { display: 'OCA', polish: 'gęś' },
  ORO: { display: 'ORO', polish: 'złoto' },
  ETA: { display: 'ETÀ', polish: 'wiek' },
  BLU: { display: 'BLU', polish: 'niebieski' },
  MAI: { display: 'MAI', polish: 'nigdy' },
  POI: { display: 'POI', polish: 'potem' },
  QUI: { display: 'QUI', polish: 'tutaj' },
  QUA: { display: 'QUA', polish: 'tu' },
  DAL: { display: 'DAL', polish: 'od' },
  DEL: { display: 'DEL', polish: 'z / od' },
  NEL: { display: 'NEL', polish: 'w' },
  SUL: { display: 'SUL', polish: 'na' },
  CASA: { display: 'CASA', polish: 'dom' },
  MARE: { display: 'MARE', polish: 'morze' },
  SOLE: { display: 'SOLE', polish: 'słońce' },
  VINO: { display: 'VINO', polish: 'wino' },
  PANE: { display: 'PANE', polish: 'chleb' },
  CANE: { display: 'CANE', polish: 'pies' },
  NOME: { display: 'NOME', polish: 'imię' },
  OLIO: { display: 'OLIO', polish: 'oliwa' },
  SALE: { display: 'SALE', polish: 'sól' },
  CIBO: { display: 'CIBO', polish: 'jedzenie' },
  CIAO: { display: 'CIAO', polish: 'cześć' },
  GRAZIE: { display: 'GRAZIE', polish: 'dziękuję' },
  SERA: { display: 'SERA', polish: 'wieczór' },
  NERO: { display: 'NERO', polish: 'czarny' },
  ROSA: { display: 'ROSA', polish: 'różowy / róża' },
  LUNA: { display: 'LUNA', polish: 'księżyc' },
  CENA: { display: 'CENA', polish: 'kolacja' },
  AMORE: { display: 'AMORE', polish: 'miłość' },
  FINE: { display: 'FINE', polish: 'koniec' },
  VITA: { display: 'VITA', polish: 'życie' },
};

const COMMON_SHORT_EN: Record<string, { display: string; polish: string }> = {
  TEA: { display: 'TEA', polish: 'herbata' },
  CUP: { display: 'CUP', polish: 'filiżanka' },
  DOG: { display: 'DOG', polish: 'pies' },
  CAT: { display: 'CAT', polish: 'kot' },
  SUN: { display: 'SUN', polish: 'słońce' },
  RUN: { display: 'RUN', polish: 'biegać' },
  FUN: { display: 'FUN', polish: 'zabawa' },
  BUS: { display: 'BUS', polish: 'autobus' },
  CAR: { display: 'CAR', polish: 'samochód' },
  MAP: { display: 'MAP', polish: 'mapa' },
  DAY: { display: 'DAY', polish: 'dzień' },
  WAY: { display: 'WAY', polish: 'droga / sposób' },
  PAY: { display: 'PAY', polish: 'płacić' },
  SAY: { display: 'SAY', polish: 'mówić' },
  KEY: { display: 'KEY', polish: 'klucz' },
  RED: { display: 'RED', polish: 'czerwony' },
  HAT: { display: 'HAT', polish: 'czapka' },
  HOT: { display: 'HOT', polish: 'gorący' },
  BED: { display: 'BED', polish: 'łóżko' },
  EGG: { display: 'EGG', polish: 'jajko' },
  ICE: { display: 'ICE', polish: 'lód' },
  YES: { display: 'YES', polish: 'tak' },
  NOW: { display: 'NOW', polish: 'teraz' },
  NEW: { display: 'NEW', polish: 'nowy' },
  OLD: { display: 'OLD', polish: 'stary' },
  BIG: { display: 'BIG', polish: 'duży' },
  ONE: { display: 'ONE', polish: 'jeden' },
  TWO: { display: 'TWO', polish: 'dwa' },
  SIX: { display: 'SIX', polish: 'sześć' },
  TEN: { display: 'TEN', polish: 'dziesięć' },
  MAN: { display: 'MAN', polish: 'mężczyzna' },
  SON: { display: 'SON', polish: 'syn' },
  DAD: { display: 'DAD', polish: 'tata' },
  MUM: { display: 'MUM', polish: 'mama' },
  SEE: { display: 'SEE', polish: 'widzieć' },
  EAT: { display: 'EAT', polish: 'jeść' },
  BUY: { display: 'BUY', polish: 'kupować' },
  FLY: { display: 'FLY', polish: 'latać' },
  SKY: { display: 'SKY', polish: 'niebo' },
  AIR: { display: 'AIR', polish: 'powietrze' },
  ART: { display: 'ART', polish: 'sztuka' },
  AGE: { display: 'AGE', polish: 'wiek' },
  LAW: { display: 'LAW', polish: 'prawo' },
  WIN: { display: 'WIN', polish: 'wygrać' },
  TRY: { display: 'TRY', polish: 'próbować' },
  TIP: { display: 'TIP', polish: 'napiwek' },
  FEE: { display: 'FEE', polish: 'opłata' },
  PIN: { display: 'PIN', polish: 'kod PIN' },
  FIX: { display: 'FIX', polish: 'naprawić' },
  MET: { display: 'MET', polish: 'spotkał' },
  SAW: { display: 'SAW', polish: 'zobaczył' },
  ATE: { display: 'ATE', polish: 'zjadł' },
  FAR: { display: 'FAR', polish: 'daleko' },
  OUT: { display: 'OUT', polish: 'na zewnątrz' },
  AND: { display: 'AND', polish: 'i / oraz' },
  THE: { display: 'THE', polish: 'ten / ta (określony)' },
  FOR: { display: 'FOR', polish: 'dla' },
  ARE: { display: 'ARE', polish: 'są / jesteś' },
  CAN: { display: 'CAN', polish: 'móc / puszka' },
  GOT: { display: 'GOT', polish: 'ma / dostał' },
  ASK: { display: 'ASK', polish: 'pytać' },
  END: { display: 'END', polish: 'koniec' },
  JOB: { display: 'JOB', polish: 'praca' },
  PEN: { display: 'PEN', polish: 'długopis' },
  BAG: { display: 'BAG', polish: 'torba' },
  BOX: { display: 'BOX', polish: 'pudełko' },
  BOY: { display: 'BOY', polish: 'chłopiec' },
  PET: { display: 'PET', polish: 'zwierzątko' },
  SEA: { display: 'SEA', polish: 'morze' },
  JAM: { display: 'JAM', polish: 'dżem' },
  OIL: { display: 'OIL', polish: 'olej' },
  PAN: { display: 'PAN', polish: 'patelnia' },
  POT: { display: 'POT', polish: 'garnek' },
  PIE: { display: 'PIE', polish: 'ciasto / placek' },
  SIT: { display: 'SIT', polish: 'siedzieć' },
  GET: { display: 'GET', polish: 'dostać' },
  LET: { display: 'LET', polish: 'pozwolić' },
  SET: { display: 'SET', polish: 'zestaw' },
  TOP: { display: 'TOP', polish: 'góra / szczyt' },
  LOW: { display: 'LOW', polish: 'niski' },
  DRY: { display: 'DRY', polish: 'suchy' },
  WET: { display: 'WET', polish: 'mokry' },
  BOOK: { display: 'BOOK', polish: 'książka' },
  MILK: { display: 'MILK', polish: 'mleko' },
  FOOD: { display: 'FOOD', polish: 'jedzenie' },
  HOME: { display: 'HOME', polish: 'dom' },
  TIME: { display: 'TIME', polish: 'czas' },
  WORK: { display: 'WORK', polish: 'praca' },
  GOOD: { display: 'GOOD', polish: 'dobry' },
  NAME: { display: 'NAME', polish: 'imię' },
  HAND: { display: 'HAND', polish: 'ręka' },
  DOOR: { display: 'DOOR', polish: 'drzwi' },
  ROOM: { display: 'ROOM', polish: 'pokój' },
  STAR: { display: 'STAR', polish: 'gwiazda' },
  TREE: { display: 'TREE', polish: 'drzewo' },
  FISH: { display: 'FISH', polish: 'ryba' },
  RAIN: { display: 'RAIN', polish: 'deszcz' },
  CITY: { display: 'CITY', polish: 'miasto' },
  LOVE: { display: 'LOVE', polish: 'miłość' },
  PLAY: { display: 'PLAY', polish: 'grać' },
  READ: { display: 'READ', polish: 'czytać' },
  OPEN: { display: 'OPEN', polish: 'otwarty' },
  HELP: { display: 'HELP', polish: 'pomoc' },
};

const COMMON_SHORT_PL: Record<string, { display: string; polish: string }> = {
  DOM: { display: 'DOM', polish: 'casa / house' },
  KOT: { display: 'KOT', polish: 'gatto / cat' },
  PIES: { display: 'PIES', polish: 'cane / dog' },
  LATO: { display: 'LATO', polish: 'estate / summer' },
  SOK: { display: 'SOK', polish: 'succo / juice' },
  BAR: { display: 'BAR', polish: 'bar' },
  NOC: { display: 'NOC', polish: 'notte / night' },
  ROK: { display: 'ROK', polish: 'anno / year' },
  SYN: { display: 'SYN', polish: 'figlio / son' },
  TAK: { display: 'TAK', polish: 'sì / yes' },
  NIE: { display: 'NIE', polish: 'no' },
  DWA: { display: 'DWA', polish: 'due / two' },
  STO: { display: 'STO', polish: 'cento / hundred' },
  PAN: { display: 'PAN', polish: 'signore / sir' },
  SOL: { display: 'SÓL', polish: 'sale / salt' },
  SER: { display: 'SER', polish: 'formaggio / cheese' },
  RYZ: { display: 'RYŻ', polish: 'riso / rice' },
  SOS: { display: 'SOS', polish: 'salsa / sauce' },
  TOR: { display: 'TOR', polish: 'binario / platform' },
  LAS: { display: 'LAS', polish: 'bosco / forest' },
  MORZE: { display: 'MORZE', polish: 'mare / sea' },
  LOT: { display: 'LOT', polish: 'volo / flight' },
  CEL: { display: 'CEL', polish: 'scopo / goal' },
  SEN: { display: 'SEN', polish: 'sonno / sleep' },
  GLOS: { display: 'GŁOS', polish: 'voce / voice' },
  CZAS: { display: 'CZAS', polish: 'tempo / time' },
  KAWA: { display: 'KAWA', polish: 'caffè / coffee' },
  WODA: { display: 'WODA', polish: 'acqua / water' },
  WINO: { display: 'WINO', polish: 'vino / wine' },
  PIWO: { display: 'PIWO', polish: 'birra / beer' },
  CHLEB: { display: 'CHLEB', polish: 'pane / bread' },
  MLEKO: { display: 'MLEKO', polish: 'latte / milk' },
  MAPA: { display: 'MAPA', polish: 'mappa / map' },
  BANK: { display: 'BANK', polish: 'banca / bank' },
  PORT: { display: 'PORT', polish: 'porto / port' },
  SKLEP: { display: 'SKLEP', polish: 'negozio / shop' },
  BILET: { display: 'BILET', polish: 'biglietto / ticket' },
  POKOJ: { display: 'POKÓJ', polish: 'camera / room' },
  STOL: { display: 'STÓŁ', polish: 'tavolo / table' },
  OKNO: { display: 'OKNO', polish: 'finestra / window' },
};

const ALPHABET_IT = 'AEIORNTLSCMPDUGBVFZH';
const ALPHABET_EN = 'EAOTINRSHDLCMUGYPWBFVK';
const ALPHABET_PL = 'AEIONRSZWTCLDKPMUYGBJ';

const COMPANION_CYCLE: CharacterId[] = [
  'panda',
  'valeria',
  'orso',
  'sofia',
  'bram',
  'marco',
  'dalia',
  'chiara',
];

export function normalizeWordtrisText(raw: string): string {
  return raw
    .trim()
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

function cleanDisplayWord(raw: string): string {
  return raw.trim().toUpperCase().replace(/[.,!?;:"'’()]/g, '');
}

export function extractShortPolishLabel(rawPolish: string): string {
  const withoutParens = rawPolish.replace(/\([^)]*\)/g, '').trim();
  const primary = withoutParens.split('/')[0].split(';')[0].trim();
  return primary || rawPolish.trim();
}

function extractSinglePolishWord(rawPolish: string): { display: string; normalized: string } | null {
  const withoutParens = rawPolish.replace(/\([^)]*\)/g, '').trim();
  const candidates = withoutParens.split(/[\/,;]+/);
  for (const cand of candidates) {
    const trimmed = cand.trim().replace(/^[„"']+|[”"'.,!?;:]+$/g, '');
    if (!trimmed || /\s/.test(trimmed) || /-/.test(trimmed)) continue;
    const normalized = normalizeWordtrisText(trimmed);
    if (normalized.length >= 3 && normalized.length <= 7) {
      return { display: cleanDisplayWord(trimmed), normalized };
    }
  }
  return null;
}

export function extractWordtrisEntries(
  modules: CourseModule[],
  minLen = 3,
  maxLen = 8
): WordtrisWordEntry[] {
  const seen = new Set<string>();
  const out: WordtrisWordEntry[] = [];

  for (const mod of modules) {
    for (const v of mod.vocabList ?? []) {
      // Take the first clean token before '/' if compound like 'buono / buona'
      const candidateRaw = v.it.split('/')[0].trim();
      // Only pure single words without spaces, apostrophes or hyphens
      if (/[\s'’-]/.test(candidateRaw)) continue;
      const normalized = normalizeWordtrisText(candidateRaw);
      if (normalized.length < minLen || normalized.length > maxLen) continue;
      if (seen.has(normalized)) continue;
      seen.add(normalized);
      const polishSingle = extractSinglePolishWord(v.pl);
      out.push({
        word: cleanDisplayWord(candidateRaw),
        normalized,
        polish: v.pl,
        polishShort: extractShortPolishLabel(v.pl),
        polishWord: polishSingle?.display,
        polishNormalized: polishSingle?.normalized,
        phonetic: v.note,
        moduleId: mod.id,
        moduleNumber: mod.number,
      });
    }
  }

  return out;
}

export function buildWordtrisDictionary(
  entries: WordtrisWordEntry[],
  courseId?: CourseLanguageId | null
): Map<string, WordtrisDictEntry> {
  const dict = new Map<string, WordtrisDictEntry>();
  const commons = courseId === 'en' ? COMMON_SHORT_EN : COMMON_SHORT_IT;
  for (const [norm, info] of Object.entries(commons)) {
    if (norm.length >= 3) {
      dict.set(norm, { display: info.display, polish: info.polish });
    }
  }
  for (const entry of entries) {
    dict.set(entry.normalized, {
      display: entry.word,
      polish: entry.polishShort,
      phonetic: entry.phonetic,
    });
  }
  return dict;
}

/**
 * Dictionary keyed by normalized Polish words (3-7 letters) for reverse IT/EN -> PL mode.
 */
export function buildWordtrisReverseDictionary(
  entries: WordtrisWordEntry[]
): Map<string, WordtrisDictEntry> {
  const dict = new Map<string, WordtrisDictEntry>();
  for (const [norm, info] of Object.entries(COMMON_SHORT_PL)) {
    if (norm.length >= 3) {
      dict.set(norm, { display: info.display, polish: info.polish });
    }
  }
  for (const entry of entries) {
    if (entry.polishNormalized && entry.polishWord && entry.polishNormalized.length >= 3) {
      dict.set(entry.polishNormalized, {
        display: entry.polishWord,
        polish: entry.word.toLowerCase(),
        phonetic: entry.phonetic,
      });
    }
  }
  return dict;
}

export interface WordtrisPromptPair {
  promptLabel: string;
  promptText: string;
  promptHint?: string;
  targetDisplay: string;
  targetNormalized: string;
  speakText: string;
  isPromptTargetLang: boolean;
}

export function getWordtrisPromptPair(
  entry: WordtrisWordEntry,
  direction: WordtrisDirection,
  courseId?: CourseLanguageId | null
): WordtrisPromptPair {
  const targetLangShort = courseId === 'en' ? 'ANG' : 'WŁ';
  if (direction === 'target-to-pl' && entry.polishWord && entry.polishNormalized) {
    return {
      promptLabel: targetLangShort,
      promptText: entry.word.toLowerCase(),
      promptHint:
        entry.phonetic && entry.phonetic.length <= 24 ? entry.phonetic : undefined,
      targetDisplay: entry.polishWord,
      targetNormalized: entry.polishNormalized,
      speakText: entry.word.toLowerCase(),
      isPromptTargetLang: true,
    };
  }
  return {
    promptLabel: 'PL',
    promptText: entry.polishShort,
    promptHint:
      entry.polishShort !== entry.polish && entry.polish.length <= 44
        ? entry.polish
        : entry.phonetic && entry.phonetic.length <= 24
        ? entry.phonetic
        : undefined,
    targetDisplay: entry.word,
    targetNormalized: entry.normalized,
    speakText: entry.word.toLowerCase(),
    isPromptTargetLang: false,
  };
}

export function buildWordtrisTargetLevels(
  modules: CourseModule[],
  courseId?: CourseLanguageId | null
): WordtrisTargetLevel[] {
  const allEntries = extractWordtrisEntries(modules, 3, 7);
  const langPrefix = courseId === 'en' ? 'en' : 'it';

  return modules.map((mod, idx) => {
    const modWords = allEntries
      .filter((e) => e.moduleId === mod.id)
      .sort((a, b) => {
        // Prefer entries that also have a clean single Polish word so BOTH directions work smoothly
        const aRev = a.polishNormalized ? 0 : 1;
        const bRev = b.polishNormalized ? 0 : 1;
        if (aRev !== bRev) return aRev - bRev;
        return a.normalized.length - b.normalized.length;
      });
    const revFallback = allEntries.filter((e) => Boolean(e.polishNormalized));
    const pool = [...modWords, ...revFallback];
    const seen = new Set<string>();
    const deduped: WordtrisWordEntry[] = [];
    for (const w of pool) {
      if (seen.has(w.normalized)) continue;
      seen.add(w.normalized);
      deduped.push(w);
      if (deduped.length >= 5) break;
    }
    return {
      id: `${langPrefix}-wt-target-${mod.number}`,
      number: mod.number,
      moduleId: mod.id,
      titlePl: `Wieża Słów ${mod.number}`,
      themePl: mod.title,
      companion: COMPANION_CYCLE[idx % COMPANION_CYCLE.length],
      xpReward: 20 + Math.min(idx * 2, 16),
      words: deduped,
    };
  });
}

export function buildWordtrisFreeLevels(
  modules: CourseModule[],
  courseId?: CourseLanguageId | null
): WordtrisFreeLevel[] {
  const allEntries = extractWordtrisEntries(modules, 3, 6);
  const langPrefix = courseId === 'en' ? 'en' : 'it';

  return modules.map((mod, idx) => {
    const modWords = allEntries
      .filter((e) => e.moduleId === mod.id && e.normalized.length <= 5)
      .sort((a, b) => {
        const aRev = a.polishNormalized && a.polishNormalized.length <= 5 ? 0 : 1;
        const bRev = b.polishNormalized && b.polishNormalized.length <= 5 ? 0 : 1;
        if (aRev !== bRev) return aRev - bRev;
        return a.normalized.length - b.normalized.length;
      });
    const fallback = allEntries.filter(
      (e) => e.normalized.length <= 5 && e.polishNormalized && e.polishNormalized.length <= 6
    );
    const featured = (modWords.length >= 4 ? modWords : fallback).slice(0, 8);
    return {
      id: `${langPrefix}-wt-free-${mod.number}`,
      number: mod.number,
      moduleId: mod.id,
      titlePl: `Wordtris ${mod.number}`,
      themePl: mod.title,
      companion: COMPANION_CYCLE[(idx + 2) % COMPANION_CYCLE.length],
      xpReward: 22 + Math.min(idx * 2, 18),
      goalWords: idx < 3 ? 3 : idx < 7 ? 4 : 5,
      speedMs: Math.max(520, 900 - idx * 26),
      featuredWords: featured,
    };
  });
}

/** Deterministic PRNG helper so tests and spawns stay smooth & predictable */
export function hashStep(seed: number): number {
  let x = (seed + 0x9e3779b9) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/**
 * Picks the next falling letter for Target Tetris mode.
 * Heavily favors unfilled letters from the target word so the game feels snappy and fair.
 */
export function pickNextTargetLetter(
  targetNormalized: string,
  filledSlots: boolean[],
  seed: number,
  courseId?: CourseLanguageId | null,
  direction: WordtrisDirection = 'pl-to-target'
): string {
  const missing: string[] = [];
  for (let i = 0; i < targetNormalized.length; i++) {
    if (!filledSlots[i]) missing.push(targetNormalized[i]);
  }
  if (missing.length === 0) return targetNormalized[0] ?? 'A';

  const r = hashStep(seed);
  // 80% chance to drop a needed letter; 20% chance to drop a distractor
  if (r < 0.8) {
    const idx = Math.floor(hashStep(seed + 17) * missing.length);
    return missing[idx];
  }

  const alphabet =
    direction === 'target-to-pl'
      ? ALPHABET_PL
      : courseId === 'en'
      ? ALPHABET_EN
      : ALPHABET_IT;
  const missingSet = new Set(missing);
  const distractors = alphabet.split('').filter((c) => !missingSet.has(c));
  const pool = distractors.length > 0 ? distractors : alphabet.split('');
  const dIdx = Math.floor(hashStep(seed + 31) * pool.length);
  return pool[dIdx];
}

export type TargetLandingOutcome =
  | { kind: 'match'; col: number; letter: string; wordComplete: boolean }
  | { kind: 'wrong-column'; col: number; letter: string; suggestedCol: number }
  | { kind: 'wrong-letter'; col: number; letter: string };

export function evaluateTargetLanding(
  targetNormalized: string,
  filledSlots: boolean[],
  col: number,
  letter: string
): TargetLandingOutcome {
  if (col >= 0 && col < targetNormalized.length && !filledSlots[col] && targetNormalized[col] === letter) {
    const nextFilled = filledSlots.map((f, i) => (i === col ? true : f));
    const wordComplete = nextFilled.every(Boolean);
    return { kind: 'match', col, letter, wordComplete };
  }

  const suggestedCol = targetNormalized
    .split('')
    .findIndex((ch, i) => !filledSlots[i] && ch === letter);
  if (suggestedCol !== -1) {
    return { kind: 'wrong-column', col, letter, suggestedCol };
  }

  return { kind: 'wrong-letter', col, letter };
}

export type TargetTrashOutcome =
  | { kind: 'good-trash'; letter: string }
  | { kind: 'wasted-needed'; letter: string; suggestedCol: number };

/**
 * Evaluates tossing the current falling letter into the Trash (Kosz) in Target Wordtris.
 * Discarding a distractor awards points without losing a heart; discarding a needed letter costs a heart.
 */
export function evaluateTargetTrash(
  targetNormalized: string,
  filledSlots: boolean[],
  letter: string
): TargetTrashOutcome {
  const suggestedCol = targetNormalized
    .split('')
    .findIndex((ch, i) => !filledSlots[i] && ch === letter);
  if (suggestedCol !== -1) {
    return { kind: 'wasted-needed', letter, suggestedCol };
  }
  return { kind: 'good-trash', letter };
}

export function createEmptyBoard(rows = FREE_ROWS, cols = FREE_COLS): WordtrisBoard {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => null));
}

export function findDropRow(board: WordtrisBoard, col: number): number {
  if (col < 0 || !board[0] || col >= board[0].length) return -1;
  for (let r = board.length - 1; r >= 0; r--) {
    if (board[r][col] === null) return r;
  }
  return -1;
}

export function placeFreeTile(
  board: WordtrisBoard,
  col: number,
  letter: string
): { board: WordtrisBoard; row: number; overflow: boolean } {
  const dropRow = findDropRow(board, col);
  if (dropRow === -1) {
    return { board, row: -1, overflow: true };
  }
  const next = board.map((r) => [...r]);
  next[dropRow][col] = letter.toUpperCase();
  return { board: next, row: dropRow, overflow: false };
}

/**
 * Weighted letter picker for Free Wordtris mode.
 * Boosts the active focus word (when provided) so players can reliably build the shown word,
 * while also drawing from featured short words for surprise combos.
 */
export function pickNextFreeLetter(
  featuredWords: WordtrisWordEntry[],
  seed: number,
  courseId?: CourseLanguageId | null,
  direction: WordtrisDirection = 'pl-to-target',
  focusWordNormalized?: string
): string {
  if (focusWordNormalized && focusWordNormalized.length >= 3 && hashStep(seed + 7) < 0.55) {
    const idx = Math.floor(hashStep(seed + 19) * focusWordNormalized.length);
    return focusWordNormalized[idx];
  }

  const bag: string[] = [];
  for (const w of featuredWords) {
    const token =
      direction === 'target-to-pl' && w.polishNormalized
        ? w.polishNormalized
        : w.normalized;
    for (const ch of token) {
      bag.push(ch);
    }
  }
  const commons =
    direction === 'target-to-pl'
      ? COMMON_SHORT_PL
      : courseId === 'en'
      ? COMMON_SHORT_EN
      : COMMON_SHORT_IT;
  const shortKeys = Object.keys(commons).slice(0, 16);
  for (const k of shortKeys) {
    for (const ch of k) bag.push(ch);
  }
  if (bag.length === 0) {
    const alpha =
      direction === 'target-to-pl'
        ? ALPHABET_PL
        : courseId === 'en'
        ? ALPHABET_EN
        : ALPHABET_IT;
    return alpha[Math.floor(hashStep(seed) * alpha.length)];
  }
  return bag[Math.floor(hashStep(seed) * bag.length)];
}

/**
 * Scans rows (LTR & RTL) and columns (TTB) for valid 3+ letter words in the dictionary.
 * Picks longest non-overlapping matches first so sub-words don't split real matches.
 */
export function findBoardWords(
  board: WordtrisBoard,
  dictionary: Map<string, WordtrisDictEntry>,
  minLen = 3
): WordtrisBoardMatch[] {
  const rows = board.length;
  const cols = rows > 0 ? board[0].length : 0;
  const candidates: WordtrisBoardMatch[] = [];

  const scanLine = (
    coords: GridCoord[],
    direction: WordtrisBoardMatch['direction']
  ) => {
    const n = coords.length;
    for (let i = 0; i < n; i++) {
      let str = '';
      for (let j = i; j < n; j++) {
        const ch = board[coords[j].row][coords[j].col];
        if (!ch) break;
        str += ch;
        const len = j - i + 1;
        if (len >= minLen) {
          const hit = dictionary.get(str);
          if (hit) {
            candidates.push({
              normalized: str,
              display: hit.display,
              polish: hit.polish,
              phonetic: hit.phonetic,
              direction,
              coords: coords.slice(i, j + 1),
            });
          }
        }
      }
    }
  };

  for (let r = 0; r < rows; r++) {
    const ltr: GridCoord[] = [];
    for (let c = 0; c < cols; c++) ltr.push({ row: r, col: c });
    scanLine(ltr, 'row-ltr');
    scanLine([...ltr].reverse(), 'row-rtl');
  }

  for (let c = 0; c < cols; c++) {
    const ttb: GridCoord[] = [];
    for (let r = 0; r < rows; r++) ttb.push({ row: r, col: c });
    scanLine(ttb, 'col-ttb');
    scanLine([...ttb].reverse(), 'col-btt');
  }

  // Prefer longer words first; avoid reusing identical coordinate sets
  candidates.sort((a, b) => b.normalized.length - a.normalized.length);
  const usedCells = new Set<string>();
  const accepted: WordtrisBoardMatch[] = [];

  for (const cand of candidates) {
    const keys = cand.coords.map((pt) => `${pt.row},${pt.col}`);
    if (keys.some((k) => usedCells.has(k))) continue;
    keys.forEach((k) => usedCells.add(k));
    accepted.push(cand);
  }

  return accepted;
}

export function clearBoardMatches(
  board: WordtrisBoard,
  matches: WordtrisBoardMatch[]
): { board: WordtrisBoard; clearedCount: number } {
  const rows = board.length;
  const cols = rows > 0 ? board[0].length : 0;
  const next = board.map((r) => [...r]);
  const toClear = new Set<string>();

  for (const m of matches) {
    for (const pt of m.coords) {
      toClear.add(`${pt.row},${pt.col}`);
    }
  }

  if (toClear.size === 0) return { board: next, clearedCount: 0 };

  for (const key of toClear) {
    const [rStr, cStr] = key.split(',');
    next[Number(rStr)][Number(cStr)] = null;
  }

  // Apply gravity per column so tiles fall into cleared gaps
  for (let c = 0; c < cols; c++) {
    const surviving: string[] = [];
    for (let r = rows - 1; r >= 0; r--) {
      if (next[r][c] !== null) surviving.push(next[r][c]!);
    }
    for (let r = rows - 1; r >= 0; r--) {
      const idx = rows - 1 - r;
      next[r][c] = idx < surviving.length ? surviving[idx] : null;
    }
  }

  return { board: next, clearedCount: toClear.size };
}
