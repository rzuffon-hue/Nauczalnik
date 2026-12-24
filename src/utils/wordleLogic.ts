import { CharacterId } from './characterLogic';

export type WordleLetterStatus = 'correct' | 'present' | 'absent' | 'empty';

export interface WordleLevel {
  id: string;
  moduleId: string;
  number: number;
  word: string; // Strictly 5 uppercase A-Z letters
  displayIt: string;
  phonetic: string;
  translationPl: string;
  cluePl: string;
  categoryPl: string;
  xpReward: number;
  companion: CharacterId;
}

export const WORDLE_MAX_ATTEMPTS = 6;
export const WORDLE_WORD_LENGTH = 5;

export const WORDLE_LEVELS: WordleLevel[] = [
  {
    id: 'wl-1',
    moduleId: 'mod-1',
    number: 1,
    word: 'CAFFE',
    displayIt: 'caffè',
    phonetic: 'kaf-FE',
    translationPl: 'kawa',
    cluePl: 'Czarny napój zamawiany rano we włoskim barze.',
    categoryPl: 'Napoje',
    xpReward: 15,
    companion: 'marco',
  },
  {
    id: 'wl-2',
    moduleId: 'mod-1',
    number: 2,
    word: 'LATTE',
    displayIt: 'latte',
    phonetic: 'LAT-te',
    translationPl: 'mleko',
    cluePl: 'Biały napój dodawany do cappuccino.',
    categoryPl: 'Napoje',
    xpReward: 15,
    companion: 'sofia',
  },
  {
    id: 'wl-3',
    moduleId: 'mod-4',
    number: 3,
    word: 'PIZZA',
    displayIt: 'pizza',
    phonetic: 'PIT-tsa',
    translationPl: 'pizza',
    cluePl: 'Najsłynniejszy włoski placek z pomidorami i mozzarellą.',
    categoryPl: 'Kuchnia',
    xpReward: 15,
    companion: 'nonna',
  },
  {
    id: 'wl-4',
    moduleId: 'mod-4',
    number: 4,
    word: 'PASTA',
    displayIt: 'pasta',
    phonetic: 'PAS-ta',
    translationPl: 'makaron',
    cluePl: 'Spaghetti lub penne na włoski obiad.',
    categoryPl: 'Kuchnia',
    xpReward: 15,
    companion: 'luca',
  },
  {
    id: 'wl-5',
    moduleId: 'mod-4',
    number: 5,
    word: 'ACQUA',
    displayIt: 'acqua',
    phonetic: 'AK-kwa',
    translationPl: 'woda',
    cluePl: 'Bezcenny płyn na pustyni Arrakis i w restauracji.',
    categoryPl: 'Napoje',
    xpReward: 15,
    companion: 'stilgar',
  },
  {
    id: 'wl-6',
    moduleId: 'mod-4',
    number: 6,
    word: 'TORTA',
    displayIt: 'torta',
    phonetic: 'TOR-ta',
    translationPl: 'ciasto / tort',
    cluePl: 'Słodki wypiek na urodziny lub do popołudniowej kawy.',
    categoryPl: 'Desery',
    xpReward: 15,
    companion: 'dalia',
  },
  {
    id: 'wl-7',
    moduleId: 'mod-11',
    number: 7,
    word: 'DOLCE',
    displayIt: 'dolce',
    phonetic: 'DOL-cze',
    translationPl: 'słodki / deser',
    cluePl: 'Przeciwieństwo słonego; część zwrotu „la ___ vita”.',
    categoryPl: 'Smaki',
    xpReward: 15,
    companion: 'chiara',
  },
  {
    id: 'wl-8',
    moduleId: 'mod-6',
    number: 8,
    word: 'TRENO',
    displayIt: 'treno',
    phonetic: 'TRE-no',
    translationPl: 'pociąg',
    cluePl: 'Środek transportu odjeżdżający ze stacji „stazione”.',
    categoryPl: 'Podróże',
    xpReward: 20,
    companion: 'falcon',
  },
  {
    id: 'wl-9',
    moduleId: 'mod-1',
    number: 9,
    word: 'AMICO',
    displayIt: 'amico',
    phonetic: 'a-MI-ko',
    translationPl: 'przyjaciel',
    cluePl: 'Bliska osoba, której możesz zaufać.',
    categoryPl: 'Relacje',
    xpReward: 20,
    companion: 'panda',
  },
  {
    id: 'wl-10',
    moduleId: 'mod-10',
    number: 10,
    word: 'CUORE',
    displayIt: 'cuore',
    phonetic: 'KŁO-re',
    translationPl: 'serce',
    cluePl: 'Symbol miłości; bije w klatce piersiowej.',
    categoryPl: 'Ciało',
    xpReward: 20,
    companion: 'valeria',
  },
  {
    id: 'wl-11',
    moduleId: 'mod-3',
    number: 11,
    word: 'NOTTE',
    displayIt: 'notte',
    phonetic: 'NOT-te',
    translationPl: 'noc',
    cluePl: 'Pora po zmroku — „Buona ___!”.',
    categoryPl: 'Czas',
    xpReward: 20,
    companion: 'gatto',
  },
  {
    id: 'wl-12',
    moduleId: 'mod-4',
    number: 12,
    word: 'FIORE',
    displayIt: 'fiore',
    phonetic: 'FJO-re',
    translationPl: 'kwiat',
    cluePl: 'Pachnąca roślina w ogrodzie lub w wazonie.',
    categoryPl: 'Przyroda',
    xpReward: 20,
    companion: 'dalia',
  },
  {
    id: 'wl-13',
    moduleId: 'mod-2',
    number: 13,
    word: 'PONTE',
    displayIt: 'ponte',
    phonetic: 'PON-te',
    translationPl: 'most',
    cluePl: 'Konstrukcja nad rzeką, np. Vecchio we Florencji.',
    categoryPl: 'Miasto',
    xpReward: 20,
    companion: 'bram',
  },
  {
    id: 'wl-14',
    moduleId: 'mod-7',
    number: 14,
    word: 'PORTA',
    displayIt: 'porta',
    phonetic: 'POR-ta',
    translationPl: 'drzwi',
    cluePl: 'Otwierasz je, gdy wchodzisz do pokoju.',
    categoryPl: 'Dom',
    xpReward: 20,
    companion: 'bram',
  },
  {
    id: 'wl-15',
    moduleId: 'mod-7',
    number: 15,
    word: 'LETTO',
    displayIt: 'letto',
    phonetic: 'LET-to',
    translationPl: 'łóżko',
    cluePl: 'Mebel w sypialni, na którym śpisz.',
    categoryPl: 'Dom',
    xpReward: 20,
    companion: 'orso',
  },
  {
    id: 'wl-16',
    moduleId: 'mod-7',
    number: 16,
    word: 'SEDIA',
    displayIt: 'sedia',
    phonetic: 'SE-dia',
    translationPl: 'krzesło',
    cluePl: 'Mebel przy stole, na którym siadasz.',
    categoryPl: 'Dom',
    xpReward: 20,
    companion: 'nonna',
  },
  {
    id: 'wl-17',
    moduleId: 'mod-7',
    number: 17,
    word: 'BAGNO',
    displayIt: 'bagno',
    phonetic: 'BA-njo',
    translationPl: 'łazienka',
    cluePl: 'Pomieszczenie z prysznicem lub wanną.',
    categoryPl: 'Dom',
    xpReward: 20,
    companion: 'chiara',
  },
  {
    id: 'wl-18',
    moduleId: 'mod-2',
    number: 18,
    word: 'TORRE',
    displayIt: 'torre',
    phonetic: 'TOR-re',
    translationPl: 'wieża',
    cluePl: 'Wysoka budowla — słynna Krzywa ___ w Pizie.',
    categoryPl: 'Miasto',
    xpReward: 25,
    companion: 'falcon',
  },
  {
    id: 'wl-19',
    moduleId: 'mod-1',
    number: 19,
    word: 'DONNA',
    displayIt: 'donna',
    phonetic: 'DON-na',
    translationPl: 'kobieta',
    cluePl: 'Dorosła osoba płci żeńskiej.',
    categoryPl: 'Ludzie',
    xpReward: 25,
    companion: 'sofia',
  },
  {
    id: 'wl-20',
    moduleId: 'mod-1',
    number: 20,
    word: 'PADRE',
    displayIt: 'padre',
    phonetic: 'PA-dre',
    translationPl: 'ojciec',
    cluePl: 'Tata po włosku (bardziej oficjalnie).',
    categoryPl: 'Rodzina',
    xpReward: 25,
    companion: 'stilgar',
  },
  {
    id: 'wl-21',
    moduleId: 'mod-1',
    number: 21,
    word: 'MADRE',
    displayIt: 'madre',
    phonetic: 'MA-dre',
    translationPl: 'matka',
    cluePl: 'Mama po włosku (bardziej oficjalnie).',
    categoryPl: 'Rodzina',
    xpReward: 25,
    companion: 'nonna',
  },
  {
    id: 'wl-22',
    moduleId: 'mod-3',
    number: 22,
    word: 'VERDE',
    displayIt: 'verde',
    phonetic: 'WER-de',
    translationPl: 'zielony',
    cluePl: 'Kolor trawy, oliwek i jednego pasa włoskiej flagi.',
    categoryPl: 'Kolory',
    xpReward: 25,
    companion: 'fennec',
  },
  {
    id: 'wl-23',
    moduleId: 'mod-3',
    number: 23,
    word: 'ROSSO',
    displayIt: 'rosso',
    phonetic: 'ROS-so',
    translationPl: 'czerwony',
    cluePl: 'Kolor pomidorów i wina Chianti.',
    categoryPl: 'Kolory',
    xpReward: 25,
    companion: 'marco',
  },
  {
    id: 'wl-24',
    moduleId: 'mod-9',
    number: 24,
    word: 'LIBRO',
    displayIt: 'libro',
    phonetic: 'LI-bro',
    translationPl: 'książka',
    cluePl: 'Ma okładkę i wiele stron do czytania.',
    categoryPl: 'Nauka',
    xpReward: 25,
    companion: 'valeria',
  },
  {
    id: 'wl-25',
    moduleId: 'mod-6',
    number: 25,
    word: 'AEREO',
    displayIt: 'aereo',
    phonetic: 'a-E-re-o',
    translationPl: 'samolot',
    cluePl: 'Lata z lotniska Fiumicino nad chmurami.',
    categoryPl: 'Podróże',
    xpReward: 25,
    companion: 'falcon',
  },
  {
    id: 'wl-26',
    moduleId: 'mod-3',
    number: 26,
    word: 'TEMPO',
    displayIt: 'tempo',
    phonetic: 'TEM-po',
    translationPl: 'czas / pogoda',
    cluePl: 'Mija szybko albo opisuje aurę za oknem.',
    categoryPl: 'Praca i plany',
    xpReward: 25,
    companion: 'stilgar',
  },
  {
    id: 'wl-27',
    moduleId: 'mod-9',
    number: 27,
    word: 'PIANO',
    displayIt: 'piano',
    phonetic: 'PJA-no',
    translationPl: 'plan / piętro / powoli',
    cluePl: 'Harmonogram działania albo „powoli” po włosku.',
    categoryPl: 'Plany',
    xpReward: 25,
    companion: 'valeria',
  },
  {
    id: 'wl-28',
    moduleId: 'mod-10',
    number: 28,
    word: 'SOGNO',
    displayIt: 'sogno',
    phonetic: 'SO-njo',
    translationPl: 'marzenie / sen',
    cluePl: 'Wielkie pragnienie lub nocna wizja.',
    categoryPl: 'Emocje',
    xpReward: 25,
    companion: 'chiara',
  },
  {
    id: 'wl-29',
    moduleId: 'mod-5',
    number: 29,
    word: 'CONTO',
    displayIt: 'conto',
    phonetic: 'KON-to',
    translationPl: 'rachunek / konto',
    cluePl: 'Prosisz o niego kelnera po włoskiej kolacji.',
    categoryPl: 'Restauracja',
    xpReward: 25,
    companion: 'luca',
  },
  {
    id: 'wl-30',
    moduleId: 'mod-5',
    number: 30,
    word: 'TOSSE',
    displayIt: 'tosse',
    phonetic: 'TOS-se',
    translationPl: 'kaszel',
    cluePl: 'Dokuczliwy objaw przeziębienia zgłaszany w aptece.',
    categoryPl: 'Zdrowie',
    xpReward: 25,
    companion: 'chiara',
  },
  {
    id: 'wl-31',
    moduleId: 'mod-8',
    number: 31,
    word: 'TARGA',
    displayIt: 'targa',
    phonetic: 'TAR-ga',
    translationPl: 'tablica rejestracyjna',
    cluePl: 'Numer pojazdu podawany pomocy drogowej.',
    categoryPl: 'Awaria',
    xpReward: 30,
    companion: 'falcon',
  },
  {
    id: 'wl-32',
    moduleId: 'mod-8',
    number: 32,
    word: 'GOMMA',
    displayIt: 'gomma',
    phonetic: 'GOM-ma',
    translationPl: 'opona / guma',
    cluePl: 'Gdy złapie przebicie na autostradzie, trzeba ją wymienić.',
    categoryPl: 'Droga',
    xpReward: 30,
    companion: 'bram',
  },
  {
    id: 'wl-33',
    moduleId: 'mod-2',
    number: 33,
    word: 'ZAINO',
    displayIt: 'zaino',
    phonetic: 'DZAJ-no',
    translationPl: 'plecak',
    cluePl: 'Podróżna torba na ramiona z dokumentami w środku.',
    categoryPl: 'Dokumenty',
    xpReward: 30,
    companion: 'stilgar',
  },
  {
    id: 'wl-34',
    moduleId: 'mod-8',
    number: 34,
    word: 'FURTO',
    displayIt: 'furto',
    phonetic: 'FUR-to',
    translationPl: 'kradzież',
    cluePl: 'Zdarzenie zgłaszane na posterunku policji.',
    categoryPl: 'Urząd',
    xpReward: 30,
    companion: 'valeria',
  },
  {
    id: 'wl-35',
    moduleId: 'mod-12',
    number: 35,
    word: 'BANCO',
    displayIt: 'banco',
    phonetic: 'BAN-ko',
    translationPl: 'lada / bar',
    cluePl: 'Pijesz przy nim poranne espresso „al ___”.',
    categoryPl: 'Kultura',
    xpReward: 30,
    companion: 'marco',
  },
  {
    id: 'wl-36',
    moduleId: 'mod-11',
    number: 36,
    word: 'FORZA',
    displayIt: 'forza',
    phonetic: 'FOR-tsa',
    translationPl: 'dawaj! / siła',
    cluePl: 'Żywy okrzyk dopingu i zachęty do działania.',
    categoryPl: 'Potoczny',
    xpReward: 30,
    companion: 'dalia',
  },
  {
    id: 'wl-37',
    moduleId: 'mod-12',
    number: 37,
    word: 'SAGRA',
    displayIt: 'sagra',
    phonetic: 'SA-gra',
    translationPl: 'festyn regionalny',
    cluePl: 'Lokalne święto kuchni, wina i muzyki we włoskim miasteczku.',
    categoryPl: 'Tradycje',
    xpReward: 30,
    companion: 'nonna',
  },
  {
    id: 'wl-38',
    moduleId: 'mod-12',
    number: 38,
    word: 'CREPI',
    displayIt: 'crepi',
    phonetic: 'KRE-pi',
    translationPl: 'niech przepadnie!',
    cluePl: 'Klasyczna odpowiedź na „In bocca al lupo!”: „___ il lupo!”.',
    categoryPl: 'Idiomy',
    xpReward: 35,
    companion: 'panda',
  },
];

export function normalizeWordleInput(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

/**
 * Evaluates a 5-letter guess using exact Wordle two-pass duplicate letter handling.
 */
export function evaluateWordleGuess(
  targetWord: string,
  guessWord: string
): WordleLetterStatus[] {
  const target = normalizeWordleInput(targetWord).slice(0, WORDLE_WORD_LENGTH);
  const guess = normalizeWordleInput(guessWord).slice(0, WORDLE_WORD_LENGTH);
  const statuses: WordleLetterStatus[] = Array(WORDLE_WORD_LENGTH).fill('absent');
  const remainingTargetCounts: Record<string, number> = {};

  // Pass 1: exact greens
  for (let i = 0; i < WORDLE_WORD_LENGTH; i += 1) {
    if (guess[i] && guess[i] === target[i]) {
      statuses[i] = 'correct';
    } else if (target[i]) {
      remainingTargetCounts[target[i]] = (remainingTargetCounts[target[i]] ?? 0) + 1;
    }
  }

  // Pass 2: yellows for remaining unconsumed target letters
  for (let i = 0; i < WORDLE_WORD_LENGTH; i += 1) {
    if (statuses[i] === 'correct') continue;
    const ch = guess[i];
    if (ch && (remainingTargetCounts[ch] ?? 0) > 0) {
      statuses[i] = 'present';
      remainingTargetCounts[ch] -= 1;
    }
  }

  return statuses;
}

const KEY_PRIORITY: Record<WordleLetterStatus, number> = {
  empty: 0,
  absent: 1,
  present: 2,
  correct: 3,
};

export function getKeyboardLetterStates(
  guesses: readonly string[],
  targetWord: string
): Record<string, WordleLetterStatus> {
  const result: Record<string, WordleLetterStatus> = {};
  for (const guess of guesses) {
    const evalRow = evaluateWordleGuess(targetWord, guess);
    const norm = normalizeWordleInput(guess);
    for (let i = 0; i < WORDLE_WORD_LENGTH; i += 1) {
      const ch = norm[i];
      if (!ch) continue;
      const prev = result[ch] ?? 'empty';
      const next = evalRow[i];
      if (KEY_PRIORITY[next] > KEY_PRIORITY[prev]) {
        result[ch] = next;
      }
    }
  }
  return result;
}

export function getDailyWordleLevel(isoDate: string): WordleLevel {
  let hash = 0;
  for (let i = 0; i < isoDate.length; i += 1) {
    hash = (hash * 31 + isoDate.charCodeAt(i)) >>> 0;
  }
  return WORDLE_LEVELS[hash % WORDLE_LEVELS.length];
}
