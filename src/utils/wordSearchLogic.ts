import { CharacterId } from './characterLogic';

export type WordSearchDifficulty = 'Łatwy' | 'Średni' | 'Trudny';

export interface WordSearchWordDef {
  id: string;
  word: string; // Uppercase normalized A-Z inside grid
  displayIt: string; // Accented / natural Italian spelling
  translationPl: string;
}

export interface WordSearchLevel {
  id: string;
  number: number;
  moduleId: string;
  titlePl: string;
  themePl: string;
  difficulty: WordSearchDifficulty;
  rows: number;
  cols: number;
  allowDiagonal: boolean;
  allowReverse: boolean;
  xpReward: number;
  companion: CharacterId;
  words: WordSearchWordDef[];
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface PlacedWord {
  def: WordSearchWordDef;
  coords: GridCoord[];
  dirRow: number;
  dirCol: number;
}

export interface BuiltWordSearchBoard {
  level: WordSearchLevel;
  grid: string[][];
  placements: PlacedWord[];
}

export interface WordSearchHintResult {
  wordId: string;
  tier: 1 | 2 | 3;
  messagePl: string;
  highlightCoord?: GridCoord;
  revealWordCoords?: GridCoord[];
}

const ITALIAN_FILL_LETTERS = 'AEIOULMNRSTCPBDGFVZ';

export function normalizeGridWord(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

export const WORD_SEARCH_LEVELS: WordSearchLevel[] = [
  // MODUŁ 1 (Intro) — 6 poziomów
  {
    id: 'ws-1',
    number: 1,
    moduleId: 'mod-1',
    titlePl: 'Włoska Kawiarnia',
    themePl: 'Kawa i słodkości przy barze',
    difficulty: 'Łatwy',
    rows: 6,
    cols: 6,
    allowDiagonal: false,
    allowReverse: false,
    xpReward: 15,
    companion: 'marco',
    words: [
      { id: 'w1', word: 'CAFFE', displayIt: 'caffè', translationPl: 'kawa' },
      { id: 'w2', word: 'LATTE', displayIt: 'latte', translationPl: 'mleko' },
      { id: 'w3', word: 'ACQUA', displayIt: 'acqua', translationPl: 'woda' },
      { id: 'w4', word: 'TORTA', displayIt: 'torta', translationPl: 'ciasto' },
      { id: 'w5', word: 'DOLCE', displayIt: 'dolce', translationPl: 'słodki / deser' },
    ],
  },
  {
    id: 'ws-2',
    number: 2,
    moduleId: 'mod-1',
    titlePl: 'Powitania na Wydmach',
    themePl: 'Pierwsze zwroty grzecznościowe',
    difficulty: 'Łatwy',
    rows: 6,
    cols: 6,
    allowDiagonal: false,
    allowReverse: false,
    xpReward: 15,
    companion: 'sofia',
    words: [
      { id: 'w1', word: 'CIAO', displayIt: 'ciao', translationPl: 'cześć / pa' },
      { id: 'w2', word: 'SALVE', displayIt: 'salve', translationPl: 'dzień dobry' },
      { id: 'w3', word: 'GRAZIE', displayIt: 'grazie', translationPl: 'dziękuję' },
      { id: 'w4', word: 'PREGO', displayIt: 'prego', translationPl: 'proszę' },
      { id: 'w5', word: 'SCUSA', displayIt: 'scusa', translationPl: 'przepraszam' },
    ],
  },
  {
    id: 'ws-3',
    number: 3,
    moduleId: 'mod-3',
    titlePl: 'Liczby w Oazie',
    themePl: 'Liczenie od jeden do dziesięć',
    difficulty: 'Łatwy',
    rows: 6,
    cols: 6,
    allowDiagonal: false,
    allowReverse: false,
    xpReward: 15,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'UNO', displayIt: 'uno', translationPl: 'jeden' },
      { id: 'w2', word: 'DUE', displayIt: 'due', translationPl: 'dwa' },
      { id: 'w3', word: 'CINQUE', displayIt: 'cinque', translationPl: 'pięć' },
      { id: 'w4', word: 'OTTO', displayIt: 'otto', translationPl: 'osiem' },
      { id: 'w5', word: 'DIECI', displayIt: 'dieci', translationPl: 'dziesięć' },
      { id: 'w6', word: 'NOVE', displayIt: 'nove', translationPl: 'dziewięć' },
    ],
  },
  {
    id: 'ws-4',
    number: 4,
    moduleId: 'mod-1',
    titlePl: 'Włoska Rodzina',
    themePl: 'Najbliżsi członkowie rodziny',
    difficulty: 'Łatwy',
    rows: 6,
    cols: 6,
    allowDiagonal: false,
    allowReverse: false,
    xpReward: 15,
    companion: 'nonna',
    words: [
      { id: 'w1', word: 'MADRE', displayIt: 'madre', translationPl: 'matka' },
      { id: 'w2', word: 'PADRE', displayIt: 'padre', translationPl: 'ojciec' },
      { id: 'w3', word: 'NONNA', displayIt: 'nonna', translationPl: 'babcia' },
      { id: 'w4', word: 'NONNO', displayIt: 'nonno', translationPl: 'dziadek' },
      { id: 'w5', word: 'FIGLIO', displayIt: 'figlio', translationPl: 'syn' },
    ],
  },
  {
    id: 'ws-5',
    number: 5,
    moduleId: 'mod-3',
    titlePl: 'Barwy Arrakis',
    themePl: 'Podstawowe kolory po włosku',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'chiara',
    words: [
      { id: 'w1', word: 'ROSSO', displayIt: 'rosso', translationPl: 'czerwony' },
      { id: 'w2', word: 'VERDE', displayIt: 'verde', translationPl: 'zielony' },
      { id: 'w3', word: 'GIALLO', displayIt: 'giallo', translationPl: 'żółty' },
      { id: 'w4', word: 'BIANCO', displayIt: 'bianco', translationPl: 'biały' },
      { id: 'w5', word: 'NERO', displayIt: 'nero', translationPl: 'czarny' },
      { id: 'w6', word: 'ROSA', displayIt: 'rosa', translationPl: 'różowy' },
    ],
  },
  {
    id: 'ws-6',
    number: 6,
    moduleId: 'mod-2',
    titlePl: 'Koszyk Owoców',
    themePl: 'Słodkie owoce z targu',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'dalia',
    words: [
      { id: 'w1', word: 'MELA', displayIt: 'mela', translationPl: 'jabłko' },
      { id: 'w2', word: 'PERA', displayIt: 'pera', translationPl: 'gruszka' },
      { id: 'w3', word: 'LIMONE', displayIt: 'limone', translationPl: 'cytryna' },
      { id: 'w4', word: 'PESCA', displayIt: 'pesca', translationPl: 'brzoskwinia' },
      { id: 'w5', word: 'BANANA', displayIt: 'banana', translationPl: 'banan' },
      { id: 'w6', word: 'UVA', displayIt: 'uva', translationPl: 'winogrona' },
    ],
  },
  {
    id: 'ws-7',
    number: 7,
    moduleId: 'mod-5',
    titlePl: 'Zwierzęta Pustyni i Lasu',
    themePl: 'Nazwy zwierząt',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'fennec',
    words: [
      { id: 'w1', word: 'GATTO', displayIt: 'gatto', translationPl: 'kot' },
      { id: 'w2', word: 'CANE', displayIt: 'cane', translationPl: 'pies' },
      { id: 'w3', word: 'VOLPE', displayIt: 'volpe', translationPl: 'lis' },
      { id: 'w4', word: 'ORSO', displayIt: 'orso', translationPl: 'niedźwiedź' },
      { id: 'w5', word: 'LEONE', displayIt: 'leone', translationPl: 'lew' },
      { id: 'w6', word: 'PESCE', displayIt: 'pesce', translationPl: 'ryba' },
    ],
  },
  {
    id: 'ws-8',
    number: 8,
    moduleId: 'mod-7',
    titlePl: 'Dom w Sietch',
    themePl: 'Pokoje i meble w domu',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'bram',
    words: [
      { id: 'w1', word: 'CASA', displayIt: 'casa', translationPl: 'dom' },
      { id: 'w2', word: 'PORTA', displayIt: 'porta', translationPl: 'drzwi' },
      { id: 'w3', word: 'LETTO', displayIt: 'letto', translationPl: 'łóżko' },
      { id: 'w4', word: 'SEDIA', displayIt: 'sedia', translationPl: 'krzesło' },
      { id: 'w5', word: 'BAGNO', displayIt: 'bagno', translationPl: 'łazienka' },
      { id: 'w6', word: 'TAVOLO', displayIt: 'tavolo', translationPl: 'stół' },
    ],
  },
  {
    id: 'ws-9',
    number: 9,
    moduleId: 'mod-4',
    titlePl: 'Pogoda i Żywioły',
    themePl: 'Słońce, wiatr i temperatura',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'falcon',
    words: [
      { id: 'w1', word: 'SOLE', displayIt: 'sole', translationPl: 'słońce' },
      { id: 'w2', word: 'VENTO', displayIt: 'vento', translationPl: 'wiatr' },
      { id: 'w3', word: 'CALDO', displayIt: 'caldo', translationPl: 'ciepło' },
      { id: 'w4', word: 'FREDDO', displayIt: 'freddo', translationPl: 'zimno' },
      { id: 'w5', word: 'NUVOLA', displayIt: 'nuvola', translationPl: 'chmura' },
      { id: 'w6', word: 'MARE', displayIt: 'mare', translationPl: 'morze' },
    ],
  },
  {
    id: 'ws-10',
    number: 10,
    moduleId: 'mod-4',
    titlePl: 'Włoski Obiad',
    themePl: 'Klasyczne smaki kuchni włoskiej',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'luca',
    words: [
      { id: 'w1', word: 'PASTA', displayIt: 'pasta', translationPl: 'makaron' },
      { id: 'w2', word: 'PIZZA', displayIt: 'pizza', translationPl: 'pizza' },
      { id: 'w3', word: 'CARNE', displayIt: 'carne', translationPl: 'mięso' },
      { id: 'w4', word: 'BURRO', displayIt: 'burro', translationPl: 'masło' },
      { id: 'w5', word: 'OLIO', displayIt: 'olio', translationPl: 'oliwa' },
      { id: 'w6', word: 'MIELE', displayIt: 'miele', translationPl: 'miód' },
    ],
  },
  {
    id: 'ws-11',
    number: 11,
    moduleId: 'mod-2',
    titlePl: 'Spacer po Mieście',
    themePl: 'Miejsca i budynki w mieście',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'stilgar',
    words: [
      { id: 'w1', word: 'PIAZZA', displayIt: 'piazza', translationPl: 'plac' },
      { id: 'w2', word: 'STRADA', displayIt: 'strada', translationPl: 'ulica' },
      { id: 'w3', word: 'PONTE', displayIt: 'ponte', translationPl: 'most' },
      { id: 'w4', word: 'MUSEO', displayIt: 'museo', translationPl: 'muzeum' },
      { id: 'w5', word: 'TORRE', displayIt: 'torre', translationPl: 'wieża' },
      { id: 'w6', word: 'PARCO', displayIt: 'parco', translationPl: 'park' },
      { id: 'w7', word: 'BANCA', displayIt: 'banca', translationPl: 'bank' },
    ],
  },
  {
    id: 'ws-12',
    number: 12,
    moduleId: 'mod-6',
    titlePl: 'Podróż przez Wydmy',
    themePl: 'Transport i nocleg',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'falcon',
    words: [
      { id: 'w1', word: 'TRENO', displayIt: 'treno', translationPl: 'pociąg' },
      { id: 'w2', word: 'AEREO', displayIt: 'aereo', translationPl: 'samolot' },
      { id: 'w3', word: 'NAVE', displayIt: 'nave', translationPl: 'statek' },
      { id: 'w4', word: 'MAPPA', displayIt: 'mappa', translationPl: 'mapa' },
      { id: 'w5', word: 'HOTEL', displayIt: 'hotel', translationPl: 'hotel' },
      { id: 'w6', word: 'PORTO', displayIt: 'porto', translationPl: 'port' },
      { id: 'w7', word: 'VIAGGIO', displayIt: 'viaggio', translationPl: 'podróż' },
    ],
  },
  {
    id: 'ws-13',
    number: 13,
    moduleId: 'mod-2',
    titlePl: 'Akademia Nauczalnika',
    themePl: 'Szkoła i nauka słówek',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'LIBRO', displayIt: 'libro', translationPl: 'książka' },
      { id: 'w2', word: 'PENNA', displayIt: 'penna', translationPl: 'długopis' },
      { id: 'w3', word: 'ZAINO', displayIt: 'zaino', translationPl: 'plecak' },
      { id: 'w4', word: 'CLASSE', displayIt: 'classe', translationPl: 'klasa' },
      { id: 'w5', word: 'ESAME', displayIt: 'esame', translationPl: 'egzamin' },
      { id: 'w6', word: 'STUDIO', displayIt: 'studio', translationPl: 'nauka' },
      { id: 'w7', word: 'CARTA', displayIt: 'carta', translationPl: 'papier' },
    ],
  },
  {
    id: 'ws-14',
    number: 14,
    moduleId: 'mod-2',
    titlePl: 'Włoska Garderoba',
    themePl: 'Ubrania i dodatki',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'sofia',
    words: [
      { id: 'w1', word: 'GONNA', displayIt: 'gonna', translationPl: 'spódnica' },
      { id: 'w2', word: 'BORSA', displayIt: 'borsa', translationPl: 'torba' },
      { id: 'w3', word: 'SCARPA', displayIt: 'scarpa', translationPl: 'but' },
      { id: 'w4', word: 'GIACCA', displayIt: 'giacca', translationPl: 'kurtka' },
      { id: 'w5', word: 'GUANTO', displayIt: 'guanto', translationPl: 'rękawiczka' },
      { id: 'w6', word: 'CALZA', displayIt: 'calza', translationPl: 'skarpetka' },
      { id: 'w7', word: 'CAMICIA', displayIt: 'camicia', translationPl: 'koszula' },
    ],
  },
  {
    id: 'ws-15',
    number: 15,
    moduleId: 'mod-1',
    titlePl: 'Przymiotniki Codzienne',
    themePl: 'Opisywanie rzeczy i miejsc',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'orso',
    words: [
      { id: 'w1', word: 'NUOVO', displayIt: 'nuovo', translationPl: 'nowy' },
      { id: 'w2', word: 'BELLO', displayIt: 'bello', translationPl: 'piękny' },
      { id: 'w3', word: 'GRANDE', displayIt: 'grande', translationPl: 'duży' },
      { id: 'w4', word: 'PICCOLO', displayIt: 'piccolo', translationPl: 'mały' },
      { id: 'w5', word: 'FORTE', displayIt: 'forte', translationPl: 'silny' },
      { id: 'w6', word: 'VELOCE', displayIt: 'veloce', translationPl: 'szybki' },
      { id: 'w7', word: 'BUONO', displayIt: 'buono', translationPl: 'dobry' },
    ],
  },
  {
    id: 'ws-16',
    number: 16,
    moduleId: 'mod-3',
    titlePl: 'Czas i Dni Tygodnia',
    themePl: 'Kalendarz po włosku',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'chiara',
    words: [
      { id: 'w1', word: 'LUNEDI', displayIt: 'lunedì', translationPl: 'poniedziałek' },
      { id: 'w2', word: 'MARTEDI', displayIt: 'martedì', translationPl: 'wtorek' },
      { id: 'w3', word: 'SABATO', displayIt: 'sabato', translationPl: 'sobota' },
      { id: 'w4', word: 'DOMENICA', displayIt: 'domenica', translationPl: 'niedziela' },
      { id: 'w5', word: 'OGGI', displayIt: 'oggi', translationPl: 'dzisiaj' },
      { id: 'w6', word: 'DOMANI', displayIt: 'domani', translationPl: 'jutro' },
      { id: 'w7', word: 'SEMPRE', displayIt: 'sempre', translationPl: 'zawsze' },
      { id: 'w8', word: 'PRESTO', displayIt: 'presto', translationPl: 'wcześnie / wkrótce' },
    ],
  },
  {
    id: 'ws-17',
    number: 17,
    moduleId: 'mod-5',
    titlePl: 'Części Ciała',
    themePl: 'Słownictwo anatomiczne',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'panda',
    words: [
      { id: 'w1', word: 'TESTA', displayIt: 'testa', translationPl: 'głowa' },
      { id: 'w2', word: 'MANO', displayIt: 'mano', translationPl: 'ręka / dłoń' },
      { id: 'w3', word: 'PIEDE', displayIt: 'piede', translationPl: 'stopa' },
      { id: 'w4', word: 'CUORE', displayIt: 'cuore', translationPl: 'serce' },
      { id: 'w5', word: 'OCCHIO', displayIt: 'occhio', translationPl: 'oko' },
      { id: 'w6', word: 'BOCCA', displayIt: 'bocca', translationPl: 'usta' },
      { id: 'w7', word: 'BRACCIO', displayIt: 'braccio', translationPl: 'ramię' },
      { id: 'w8', word: 'SPALLA', displayIt: 'spalla', translationPl: 'bark' },
    ],
  },
  {
    id: 'ws-18',
    number: 18,
    moduleId: 'mod-4',
    titlePl: 'Zawody i Pasje',
    themePl: 'Praca, sztuka i rozrywka',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'dalia',
    words: [
      { id: 'w1', word: 'MEDICO', displayIt: 'medico', translationPl: 'lekarz' },
      { id: 'w2', word: 'CUOCO', displayIt: 'cuoco', translationPl: 'kucharz' },
      { id: 'w3', word: 'ARTISTA', displayIt: 'artista', translationPl: 'artysta' },
      { id: 'w4', word: 'AUTISTA', displayIt: 'autista', translationPl: 'kierowca' },
      { id: 'w5', word: 'MUSICA', displayIt: 'musica', translationPl: 'muzyka' },
      { id: 'w6', word: 'CINEMA', displayIt: 'cinema', translationPl: 'kino' },
      { id: 'w7', word: 'SPORT', displayIt: 'sport', translationPl: 'sport' },
      { id: 'w8', word: 'TEATRO', displayIt: 'teatro', translationPl: 'teatr' },
    ],
  },
  // NOWE POZIOMY 19–50 DOPASOWANE DO MODUŁÓW 1–9
  {
    id: 'ws-19',
    number: 19,
    moduleId: 'mod-2',
    titlePl: 'Kierunki i Spotkania',
    themePl: 'Prawo, lewo i pierwsze rozmowy',
    difficulty: 'Łatwy',
    rows: 6,
    cols: 6,
    allowDiagonal: false,
    allowReverse: false,
    xpReward: 15,
    companion: 'luca',
    words: [
      { id: 'w1', word: 'DOVE', displayIt: 'dove', translationPl: 'gdzie' },
      { id: 'w2', word: 'DESTRA', displayIt: 'destra', translationPl: 'prawo' },
      { id: 'w3', word: 'DRITTO', displayIt: 'dritto', translationPl: 'prosto' },
      { id: 'w4', word: 'VICINO', displayIt: 'vicino', translationPl: 'blisko' },
      { id: 'w5', word: 'AMICO', displayIt: 'amico', translationPl: 'przyjaciel' },
    ],
  },
  {
    id: 'ws-20',
    number: 20,
    moduleId: 'mod-4',
    titlePl: 'Codzienna Rutyna',
    themePl: 'Poranek i wieczorne czynności',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'orso',
    words: [
      { id: 'w1', word: 'SVEGLIA', displayIt: 'sveglia', translationPl: 'budzik' },
      { id: 'w2', word: 'DOCCIA', displayIt: 'doccia', translationPl: 'prysznic' },
      { id: 'w3', word: 'PRESTO', displayIt: 'presto', translationPl: 'wcześnie' },
      { id: 'w4', word: 'TARDO', displayIt: 'tardo', translationPl: 'późny' },
      { id: 'w5', word: 'MATTINA', displayIt: 'mattina', translationPl: 'ranek' },
      { id: 'w6', word: 'NOTTE', displayIt: 'notte', translationPl: 'noc' },
    ],
  },
  {
    id: 'ws-21',
    number: 21,
    moduleId: 'mod-5',
    titlePl: 'Apteka i Zdrowie',
    themePl: 'Lekarstwa i samopoczucie',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'panda',
    words: [
      { id: 'w1', word: 'FEBBRE', displayIt: 'febbre', translationPl: 'gorączka' },
      { id: 'w2', word: 'TOSSE', displayIt: 'tosse', translationPl: 'kaszel' },
      { id: 'w3', word: 'RICETTA', displayIt: 'ricetta', translationPl: 'recepta' },
      { id: 'w4', word: 'SALUTE', displayIt: 'salute', translationPl: 'zdrowie' },
      { id: 'w5', word: 'DOLORE', displayIt: 'dolore', translationPl: 'ból' },
      { id: 'w6', word: 'DOTTORE', displayIt: 'dottore', translationPl: 'lekarz' },
    ],
  },
  {
    id: 'ws-22',
    number: 22,
    moduleId: 'mod-5',
    titlePl: 'Sklepy i Płatności',
    themePl: 'Kasa, reszta i zakupy',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 20,
    companion: 'marco',
    words: [
      { id: 'w1', word: 'PREZZO', displayIt: 'prezzo', translationPl: 'cena' },
      { id: 'w2', word: 'SCONTO', displayIt: 'sconto', translationPl: 'zniżka' },
      { id: 'w3', word: 'RESTO', displayIt: 'resto', translationPl: 'reszta' },
      { id: 'w4', word: 'CASSA', displayIt: 'cassa', translationPl: 'kasa' },
      { id: 'w5', word: 'APERTO', displayIt: 'aperto', translationPl: 'otwarte' },
      { id: 'w6', word: 'CHIUSO', displayIt: 'chiuso', translationPl: 'zamknięte' },
    ],
  },
  {
    id: 'ws-23',
    number: 23,
    moduleId: 'mod-5',
    titlePl: 'Plany na Przyszłość',
    themePl: 'Czasowniki w futuro semplice',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'FUTURO', displayIt: 'futuro', translationPl: 'przyszłość' },
      { id: 'w2', word: 'DOMANI', displayIt: 'domani', translationPl: 'jutro' },
      { id: 'w3', word: 'VIAGGIO', displayIt: 'viaggio', translationPl: 'podróż' },
      { id: 'w4', word: 'PROGETTO', displayIt: 'progetto', translationPl: 'projekt' },
      { id: 'w5', word: 'ANDRO', displayIt: 'andrò', translationPl: 'pójdę / pojadę' },
      { id: 'w6', word: 'VEDRO', displayIt: 'vedrò', translationPl: 'zobaczę' },
      { id: 'w7', word: 'SPERO', displayIt: 'spero', translationPl: 'mam nadzieję' },
    ],
  },
  {
    id: 'ws-24',
    number: 24,
    moduleId: 'mod-6',
    titlePl: 'Dworzec i Bilety',
    themePl: 'Perony, odjazdy i opóźnienia',
    difficulty: 'Średni',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 20,
    companion: 'falcon',
    words: [
      { id: 'w1', word: 'BINARIO', displayIt: 'binario', translationPl: 'peron / tor' },
      { id: 'w2', word: 'RITARDO', displayIt: 'ritardo', translationPl: 'opóźnienie' },
      { id: 'w3', word: 'ARRIVO', displayIt: 'arrivo', translationPl: 'przyjazd' },
      { id: 'w4', word: 'PARTENZA', displayIt: 'partenza', translationPl: 'odjazd' },
      { id: 'w5', word: 'POSTO', displayIt: 'posto', translationPl: 'miejsce' },
      { id: 'w6', word: 'VALIGIA', displayIt: 'valigia', translationPl: 'walizka' },
    ],
  },
  {
    id: 'ws-25',
    number: 25,
    moduleId: 'mod-6',
    titlePl: 'Hotel i Rezerwacja',
    themePl: 'Meldunek, pokój i śniadanie',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'sofia',
    words: [
      { id: 'w1', word: 'ALBERGO', displayIt: 'albergo', translationPl: 'hotel' },
      { id: 'w2', word: 'CAMERA', displayIt: 'camera', translationPl: 'pokój' },
      { id: 'w3', word: 'DOPPIA', displayIt: 'doppia', translationPl: 'dwuosobowy' },
      { id: 'w4', word: 'SINGOLA', displayIt: 'singola', translationPl: 'jednoosobowy' },
      { id: 'w5', word: 'CHIAVE', displayIt: 'chiave', translationPl: 'klucz' },
      { id: 'w6', word: 'CONTO', displayIt: 'conto', translationPl: 'rachunek' },
      { id: 'w7', word: 'OSPITE', displayIt: 'ospite', translationPl: 'gość' },
    ],
  },
  {
    id: 'ws-26',
    number: 26,
    moduleId: 'mod-6',
    titlePl: 'Wspomnienia z Przeszłości',
    themePl: 'Dzieciństwo, wakacje i nawyki',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'nonna',
    words: [
      { id: 'w1', word: 'IERI', displayIt: 'ieri', translationPl: 'wczoraj' },
      { id: 'w2', word: 'RICORDO', displayIt: 'ricordo', translationPl: 'wspomnienie' },
      { id: 'w3', word: 'PASSATO', displayIt: 'passato', translationPl: 'przeszłość' },
      { id: 'w4', word: 'ESTATE', displayIt: 'estate', translationPl: 'lato' },
      { id: 'w5', word: 'VACANZA', displayIt: 'vacanza', translationPl: 'wakacje' },
      { id: 'w6', word: 'BAMBINO', displayIt: 'bambino', translationPl: 'dziecko' },
      { id: 'w7', word: 'SEMPRE', displayIt: 'sempre', translationPl: 'zawsze' },
    ],
  },
  {
    id: 'ws-27',
    number: 27,
    moduleId: 'mod-6',
    titlePl: 'Opinie i Zaproszenia',
    themePl: 'Porównania, zgoda i odmowa',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'chiara',
    words: [
      { id: 'w1', word: 'OPINIONE', displayIt: 'opinione', translationPl: 'opinia' },
      { id: 'w2', word: 'SECONDO', displayIt: 'secondo', translationPl: 'według' },
      { id: 'w3', word: 'INVITO', displayIt: 'invito', translationPl: 'zaproszenie' },
      { id: 'w4', word: 'FESTA', displayIt: 'festa', translationPl: 'impreza / święto' },
      { id: 'w5', word: 'MEGLIO', displayIt: 'meglio', translationPl: 'lepiej' },
      { id: 'w6', word: 'PEGGIO', displayIt: 'peggio', translationPl: 'gorzej' },
      { id: 'w7', word: 'PENSO', displayIt: 'penso', translationPl: 'myślę' },
    ],
  },
  {
    id: 'ws-28',
    number: 28,
    moduleId: 'mod-10',
    titlePl: 'Emocje i Marzenia',
    themePl: 'Nadzieja, radość i pragnienia',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'dalia',
    words: [
      { id: 'w1', word: 'SOGNO', displayIt: 'sogno', translationPl: 'marzenie / sen' },
      { id: 'w2', word: 'GIOIA', displayIt: 'gioia', translationPl: 'radość' },
      { id: 'w3', word: 'DUBBIO', displayIt: 'dubbio', translationPl: 'wątpliwość' },
      { id: 'w4', word: 'PAURA', displayIt: 'paura', translationPl: 'strach' },
      { id: 'w5', word: 'FELICE', displayIt: 'felice', translationPl: 'szczęśliwy' },
      { id: 'w6', word: 'STUPORE', displayIt: 'stupore', translationPl: 'zdumienie' },
      { id: 'w7', word: 'DESIDERIO', displayIt: 'desiderio', translationPl: 'pragnienie' },
    ],
  },
  {
    id: 'ws-29',
    number: 29,
    moduleId: 'mod-9',
    titlePl: 'Praca i Biuro',
    themePl: 'Kariera, spotkania i projekty',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'stilgar',
    words: [
      { id: 'w1', word: 'UFFICIO', displayIt: 'ufficio', translationPl: 'biuro' },
      { id: 'w2', word: 'LAVORO', displayIt: 'lavoro', translationPl: 'praca' },
      { id: 'w3', word: 'AZIENDA', displayIt: 'azienda', translationPl: 'firma' },
      { id: 'w4', word: 'COLLEGA', displayIt: 'collega', translationPl: 'kolega z pracy' },
      { id: 'w5', word: 'SQUADRA', displayIt: 'squadra', translationPl: 'zespół' },
      { id: 'w6', word: 'STIPENDIO', displayIt: 'stipendio', translationPl: 'pensja' },
      { id: 'w7', word: 'CARRIERA', displayIt: 'carriera', translationPl: 'kariera' },
    ],
  },
  {
    id: 'ws-30',
    number: 30,
    moduleId: 'mod-9',
    titlePl: 'Książki i Wiadomości',
    themePl: 'Prasa, artykuły i literatura',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'GIORNALE', displayIt: 'giornale', translationPl: 'gazeta' },
      { id: 'w2', word: 'NOTIZIA', displayIt: 'notizia', translationPl: 'wiadomość' },
      { id: 'w3', word: 'AUTORE', displayIt: 'autore', translationPl: 'autor' },
      { id: 'w4', word: 'PAGINA', displayIt: 'pagina', translationPl: 'strona' },
      { id: 'w5', word: 'RIVISTA', displayIt: 'rivista', translationPl: 'czasopismo' },
      { id: 'w6', word: 'LETTURA', displayIt: 'lettura', translationPl: 'czytanie / lektura' },
      { id: 'w7', word: 'STORIA', displayIt: 'storia', translationPl: 'historia' },
    ],
  },
  {
    id: 'ws-31',
    number: 31,
    moduleId: 'mod-10',
    titlePl: 'Przyroda i Ekologia',
    themePl: 'Ochrona środowiska i krajobraz',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'fennec',
    words: [
      { id: 'w1', word: 'NATURA', displayIt: 'natura', translationPl: 'natura' },
      { id: 'w2', word: 'FORESTA', displayIt: 'foresta', translationPl: 'las' },
      { id: 'w3', word: 'MONTAGNA', displayIt: 'montagna', translationPl: 'góra' },
      { id: 'w4', word: 'FIUME', displayIt: 'fiume', translationPl: 'rzeka' },
      { id: 'w5', word: 'AMBIENTE', displayIt: 'ambiente', translationPl: 'środowisko' },
      { id: 'w6', word: 'ENERGIA', displayIt: 'energia', translationPl: 'energia' },
      { id: 'w7', word: 'PIANETA', displayIt: 'pianeta', translationPl: 'planeta' },
      { id: 'w8', word: 'RICICLO', displayIt: 'riciclo', translationPl: 'recykling' },
    ],
  },
  {
    id: 'ws-32',
    number: 32,
    moduleId: 'mod-11',
    titlePl: 'Debata i Argumenty',
    themePl: 'Dyskusja, dowody i wnioski B2',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'stilgar',
    words: [
      { id: 'w1', word: 'TESI', displayIt: 'tesi', translationPl: 'teza' },
      { id: 'w2', word: 'PROVA', displayIt: 'prova', translationPl: 'dowód / próba' },
      { id: 'w3', word: 'RAGIONE', displayIt: 'ragione', translationPl: 'racja / powód' },
      { id: 'w4', word: 'PENSIERO', displayIt: 'pensiero', translationPl: 'myśl' },
      { id: 'w5', word: 'ESEMPIO', displayIt: 'esempio', translationPl: 'przykład' },
      { id: 'w6', word: 'ANALISI', displayIt: 'analisi', translationPl: 'analiza' },
      { id: 'w7', word: 'SCELTA', displayIt: 'scelta', translationPl: 'wybór' },
    ],
  },
  {
    id: 'ws-33',
    number: 33,
    moduleId: 'mod-9',
    titlePl: 'Nauka i Odkrycia',
    themePl: 'Badania, metody i wiedza',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'SCIENZA', displayIt: 'scienza', translationPl: 'nauka' },
      { id: 'w2', word: 'RICERCA', displayIt: 'ricerca', translationPl: 'badania' },
      { id: 'w3', word: 'METODO', displayIt: 'metodo', translationPl: 'metoda' },
      { id: 'w4', word: 'DATO', displayIt: 'dato', translationPl: 'dana / fakt' },
      { id: 'w5', word: 'TEORIA', displayIt: 'teoria', translationPl: 'teoria' },
      { id: 'w6', word: 'STELLA', displayIt: 'stella', translationPl: 'gwiazda' },
      { id: 'w7', word: 'SPAZIO', displayIt: 'spazio', translationPl: 'kosmos / przestrzeń' },
    ],
  },
  {
    id: 'ws-34',
    number: 34,
    moduleId: 'mod-11',
    titlePl: 'Społeczeństwo i Prawo',
    themePl: 'Zasady, wolność i wspólnota',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'bram',
    words: [
      { id: 'w1', word: 'LEGGE', displayIt: 'legge', translationPl: 'prawo / ustawa' },
      { id: 'w2', word: 'DIRITTO', displayIt: 'diritto', translationPl: 'prawo / uprawnienie' },
      { id: 'w3', word: 'DOVERE', displayIt: 'dovere', translationPl: 'obowiązek' },
      { id: 'w4', word: 'LIBERTA', displayIt: 'libertà', translationPl: 'wolność' },
      { id: 'w5', word: 'NORMA', displayIt: 'norma', translationPl: 'norma / przepis' },
      { id: 'w6', word: 'STATO', displayIt: 'stato', translationPl: 'państwo' },
      { id: 'w7', word: 'VALORE', displayIt: 'valore', translationPl: 'wartość' },
      { id: 'w8', word: 'CULTURA', displayIt: 'cultura', translationPl: 'kultura' },
    ],
  },
  {
    id: 'ws-35',
    number: 35,
    moduleId: 'mod-11',
    titlePl: 'Kluczowe Czasowniki B2',
    themePl: 'Myślenie, ocena i decyzje',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'gatto',
    words: [
      { id: 'w1', word: 'CAPIRE', displayIt: 'capire', translationPl: 'zrozumieć' },
      { id: 'w2', word: 'CREDERE', displayIt: 'credere', translationPl: 'wierzyć / sądzić' },
      { id: 'w3', word: 'AGIRE', displayIt: 'agire', translationPl: 'działać' },
      { id: 'w4', word: 'NOTARE', displayIt: 'notare', translationPl: 'zauważyć' },
      { id: 'w5', word: 'EVITARE', displayIt: 'evitare', translationPl: 'unikać' },
      { id: 'w6', word: 'TROVARE', displayIt: 'trovare', translationPl: 'znaleźć' },
      { id: 'w7', word: 'RISOLVO', displayIt: 'risolvo', translationPl: 'rozwiązuję' },
      { id: 'w8', word: 'CAMBIARE', displayIt: 'cambiare', translationPl: 'zmieniać' },
    ],
  },
  {
    id: 'ws-36',
    number: 36,
    moduleId: 'mod-10',
    titlePl: 'Sztuka i Architektura',
    themePl: 'Renesans, obrazy i muzea Włoch',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 35,
    companion: 'sofia',
    words: [
      { id: 'w1', word: 'ARTE', displayIt: 'arte', translationPl: 'sztuka' },
      { id: 'w2', word: 'QUADRO', displayIt: 'quadro', translationPl: 'obraz' },
      { id: 'w3', word: 'STATUA', displayIt: 'statua', translationPl: 'rzeźba / posąg' },
      { id: 'w4', word: 'CUPOLA', displayIt: 'cupola', translationPl: 'kopuła' },
      { id: 'w5', word: 'PALAZZO', displayIt: 'palazzo', translationPl: 'pałac / kamienica' },
      { id: 'w6', word: 'PITTORE', displayIt: 'pittore', translationPl: 'malarz' },
      { id: 'w7', word: 'BELLEZZA', displayIt: 'bellezza', translationPl: 'piękno' },
      { id: 'w8', word: 'OPERA', displayIt: 'opera', translationPl: 'dzieło / opera' },
    ],
  },
  // MODUŁ 7 (Mieszkanie, wynajem i dom)
  {
    id: 'ws-37',
    number: 37,
    moduleId: 'mod-7',
    titlePl: 'Szukanie Mieszkania',
    themePl: 'Ogłoszenia, piętro i wynajem',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 25,
    companion: 'bram',
    words: [
      { id: 'w1', word: 'AFFITTO', displayIt: 'affitto', translationPl: 'czynsz / najem' },
      { id: 'w2', word: 'STANZA', displayIt: 'stanza', translationPl: 'pokój' },
      { id: 'w3', word: 'PIANO', displayIt: 'piano', translationPl: 'piętro' },
      { id: 'w4', word: 'BALCONE', displayIt: 'balcone', translationPl: 'balkon' },
      { id: 'w5', word: 'CUCINA', displayIt: 'cucina', translationPl: 'kuchnia' },
      { id: 'w6', word: 'LIBERO', displayIt: 'libero', translationPl: 'wolny' },
    ],
  },
  {
    id: 'ws-38',
    number: 38,
    moduleId: 'mod-7',
    titlePl: 'Umowa Najmu i Kaucja',
    themePl: 'Formalności, rachunki i klucze',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 25,
    companion: 'chiara',
    words: [
      { id: 'w1', word: 'CAPARRA', displayIt: 'caparra', translationPl: 'kaucja' },
      { id: 'w2', word: 'BOLLETTA', displayIt: 'bolletta', translationPl: 'rachunek za media' },
      { id: 'w3', word: 'CHIAVI', displayIt: 'chiavi', translationPl: 'klucze' },
      { id: 'w4', word: 'SPESE', displayIt: 'spese', translationPl: 'opłaty' },
      { id: 'w5', word: 'FIRMA', displayIt: 'firma', translationPl: 'podpis' },
      { id: 'w6', word: 'CANONE', displayIt: 'canone', translationPl: 'czynsz umowny' },
      { id: 'w7', word: 'MESE', displayIt: 'mese', translationPl: 'miesiąc' },
    ],
  },
  {
    id: 'ws-39',
    number: 39,
    moduleId: 'mod-7',
    titlePl: 'Usterki i Naprawy',
    themePl: 'Hydraulik, kran i ogrzewanie',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'orso',
    words: [
      { id: 'w1', word: 'ROTTO', displayIt: 'rotto', translationPl: 'zepsuty' },
      { id: 'w2', word: 'GUASTO', displayIt: 'guasto', translationPl: 'awaria / usterka' },
      { id: 'w3', word: 'ACQUA', displayIt: 'acqua', translationPl: 'woda' },
      { id: 'w4', word: 'LUCE', displayIt: 'luce', translationPl: 'światło / prąd' },
      { id: 'w5', word: 'GAS', displayIt: 'gas', translationPl: 'gaz' },
      { id: 'w6', word: 'TECNICO', displayIt: 'tecnico', translationPl: 'technik' },
      { id: 'w7', word: 'PERDE', displayIt: 'perde', translationPl: 'cieknie / traci' },
    ],
  },
  {
    id: 'ws-40',
    number: 40,
    moduleId: 'mod-7',
    titlePl: 'Sąsiedzi i Segregacja',
    themePl: 'Wspólnota, cisza i odpady',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'nonna',
    words: [
      { id: 'w1', word: 'VICINO', displayIt: 'vicino', translationPl: 'sąsiad' },
      { id: 'w2', word: 'RUMORE', displayIt: 'rumore', translationPl: 'hałas' },
      { id: 'w3', word: 'VETRO', displayIt: 'vetro', translationPl: 'szkło' },
      { id: 'w4', word: 'CARTA', displayIt: 'carta', translationPl: 'papier / makulatura' },
      { id: 'w5', word: 'UMIDO', displayIt: 'umido', translationPl: 'odpady bio' },
      { id: 'w6', word: 'PLASTICA', displayIt: 'plastica', translationPl: 'plastik' },
      { id: 'w7', word: 'PORTONE', displayIt: 'portone', translationPl: 'brama wejściowa' },
      { id: 'w8', word: 'CORTILE', displayIt: 'cortile', translationPl: 'podwórko' },
    ],
  },
  // MODUŁ 8 (Sytuacje awaryjne, dokumenty i urząd)
  {
    id: 'ws-41',
    number: 41,
    moduleId: 'mod-8',
    titlePl: 'Dokumenty i Portfel',
    themePl: 'Zguba rzeczy osobistych',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 25,
    companion: 'gatto',
    words: [
      { id: 'w1', word: 'PERSO', displayIt: 'perso', translationPl: 'zgubiony' },
      { id: 'w2', word: 'PATENTE', displayIt: 'patente', translationPl: 'prawo jazdy' },
      { id: 'w3', word: 'CARTA', displayIt: 'carta', translationPl: 'karta / dowód' },
      { id: 'w4', word: 'FURTO', displayIt: 'furto', translationPl: 'kradzież' },
      { id: 'w5', word: 'ZAINO', displayIt: 'zaino', translationPl: 'plecak' },
      { id: 'w6', word: 'SOLDI', displayIt: 'soldi', translationPl: 'pieniądze' },
    ],
  },
  {
    id: 'ws-42',
    number: 42,
    moduleId: 'mod-8',
    titlePl: 'Komisariat i Zgłoszenie',
    themePl: 'Policja, protokół i podpisy',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'stilgar',
    words: [
      { id: 'w1', word: 'POLIZIA', displayIt: 'polizia', translationPl: 'policja' },
      { id: 'w2', word: 'DENUNCIA', displayIt: 'denuncia', translationPl: 'zgłoszenie' },
      { id: 'w3', word: 'VERBALE', displayIt: 'verbale', translationPl: 'protokół' },
      { id: 'w4', word: 'AGENTE', displayIt: 'agente', translationPl: 'funkcjonariusz' },
      { id: 'w5', word: 'COPIA', displayIt: 'copia', translationPl: 'kopia' },
      { id: 'w6', word: 'TIMBRO', displayIt: 'timbro', translationPl: 'pieczątka' },
      { id: 'w7', word: 'RUBATO', displayIt: 'rubato', translationPl: 'skradziony' },
    ],
  },
  {
    id: 'ws-43',
    number: 43,
    moduleId: 'mod-8',
    titlePl: 'Ambasada i Formularze',
    themePl: 'Wizyta w konsulacie i banku',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'MODULO', displayIt: 'modulo', translationPl: 'formularz' },
      { id: 'w2', word: 'CODICE', displayIt: 'codice', translationPl: 'kod' },
      { id: 'w3', word: 'VALIDO', displayIt: 'valido', translationPl: 'ważny' },
      { id: 'w4', word: 'SCADUTO', displayIt: 'scaduto', translationPl: 'nieważny / wygasły' },
      { id: 'w5', word: 'BANCA', displayIt: 'banca', translationPl: 'bank' },
      { id: 'w6', word: 'CONSOLO', displayIt: 'consolo', translationPl: 'konsul' },
      { id: 'w7', word: 'UFFICIO', displayIt: 'ufficio', translationPl: 'urząd / biuro' },
    ],
  },
  {
    id: 'ws-44',
    number: 44,
    moduleId: 'mod-8',
    titlePl: 'Pomoc Drogowa i Auto',
    themePl: 'Autostrada, opona i laweta',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'falcon',
    words: [
      { id: 'w1', word: 'TARGA', displayIt: 'targa', translationPl: 'tablica rejestr.' },
      { id: 'w2', word: 'GOMMA', displayIt: 'gomma', translationPl: 'opona' },
      { id: 'w3', word: 'BUCATO', displayIt: 'bucato', translationPl: 'przebity' },
      { id: 'w4', word: 'SOCCORSO', displayIt: 'soccorso', translationPl: 'pomoc / ratunek' },
      { id: 'w5', word: 'STRADA', displayIt: 'strada', translationPl: 'droga' },
      { id: 'w6', word: 'USCITA', displayIt: 'uscita', translationPl: 'zjazd / wyjście' },
      { id: 'w7', word: 'MACCHINA', displayIt: 'macchina', translationPl: 'samochód' },
      { id: 'w8', word: 'FERMA', displayIt: 'ferma', translationPl: 'zatrzymana' },
    ],
  },
  {
    id: 'ws-45',
    number: 45,
    moduleId: 'mod-8',
    titlePl: 'Pogotowie i Polisa',
    themePl: 'Zdrowie, karetka i ubezpieczenie',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 35,
    companion: 'panda',
    words: [
      { id: 'w1', word: 'PRONTO', displayIt: 'pronto', translationPl: 'gotowy / pogotowie' },
      { id: 'w2', word: 'POLIZZA', displayIt: 'polizza', translationPl: 'polisa' },
      { id: 'w3', word: 'FATTURA', displayIt: 'fattura', translationPl: 'faktura' },
      { id: 'w4', word: 'TESSERA', displayIt: 'tessera', translationPl: 'karta / legitymacja' },
      { id: 'w5', word: 'MEDICO', displayIt: 'medico', translationPl: 'lekarz' },
      { id: 'w6', word: 'OSPEDALE', displayIt: 'ospedale', translationPl: 'szpital' },
      { id: 'w7', word: 'AIUTO', displayIt: 'aiuto', translationPl: 'pomoc' },
      { id: 'w8', word: 'URGENZA', displayIt: 'urgenza', translationPl: 'nagły przypadek' },
    ],
  },
  // MODUŁ 9 (Żywy język potoczny i kultura regionalna)
  {
    id: 'ws-46',
    number: 46,
    moduleId: 'mod-12',
    titlePl: 'Włoski Bar na Stojąco',
    themePl: 'Espresso przy ladzie i szybka kawa',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    allowDiagonal: true,
    allowReverse: false,
    xpReward: 25,
    companion: 'marco',
    words: [
      { id: 'w1', word: 'BANCO', displayIt: 'banco', translationPl: 'lada w barze' },
      { id: 'w2', word: 'VOLO', displayIt: 'volo', translationPl: 'lot / w biegu' },
      { id: 'w3', word: 'OFFRO', displayIt: 'offro', translationPl: 'stawiam / częstuję' },
      { id: 'w4', word: 'CASSA', displayIt: 'cassa', translationPl: 'kasa' },
      { id: 'w5', word: 'CAFFE', displayIt: 'caffè', translationPl: 'espresso' },
      { id: 'w6', word: 'CALDO', displayIt: 'caldo', translationPl: 'gorący' },
    ],
  },
  {
    id: 'ws-47',
    number: 47,
    moduleId: 'mod-12',
    titlePl: 'Wykrzykniki Uliczne',
    themePl: 'Magari, boh, dai i figurati',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'sofia',
    words: [
      { id: 'w1', word: 'MAGARI', displayIt: 'magari', translationPl: 'oby / chciałoby się' },
      { id: 'w2', word: 'FIGURATI', displayIt: 'figurati', translationPl: 'nie ma za co' },
      { id: 'w3', word: 'MACCHE', displayIt: 'macché', translationPl: 'skądże / gdzie tam' },
      { id: 'w4', word: 'MENOMALE', displayIt: 'menomale', translationPl: 'całe szczęście' },
      { id: 'w5', word: 'CERTO', displayIt: 'certo', translationPl: 'jasne / oczywiście' },
      { id: 'w6', word: 'PECCATO', displayIt: 'peccato', translationPl: 'szkoda' },
      { id: 'w7', word: 'ALLORA', displayIt: 'allora', translationPl: 'więc / no to' },
    ],
  },
  {
    id: 'ws-48',
    number: 48,
    moduleId: 'mod-12',
    titlePl: 'Kino, Muzyka i Scena',
    themePl: 'Festiwale, reżyseria i napisy',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'dalia',
    words: [
      { id: 'w1', word: 'REGISTA', displayIt: 'regista', translationPl: 'reżyser' },
      { id: 'w2', word: 'CANZONE', displayIt: 'canzone', translationPl: 'piosenka' },
      { id: 'w3', word: 'CONCERTO', displayIt: 'concerto', translationPl: 'koncert' },
      { id: 'w4', word: 'PALCO', displayIt: 'palco', translationPl: 'scena / loża' },
      { id: 'w5', word: 'VIVO', displayIt: 'vivo', translationPl: 'na żywo / żywy' },
      { id: 'w6', word: 'LINGUA', displayIt: 'lingua', translationPl: 'język' },
      { id: 'w7', word: 'ATTORE', displayIt: 'attore', translationPl: 'aktor' },
    ],
  },
  {
    id: 'ws-49',
    number: 49,
    moduleId: 'mod-12',
    titlePl: 'Regiony i Festyny',
    themePl: 'Sagra, aperitivo i smaki lokalne',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 30,
    companion: 'luca',
    words: [
      { id: 'w1', word: 'SAGRA', displayIt: 'sagra', translationPl: 'festyn kulinarny' },
      { id: 'w2', word: 'REGIONE', displayIt: 'regione', translationPl: 'region' },
      { id: 'w3', word: 'DIALETTO', displayIt: 'dialetto', translationPl: 'dialekt' },
      { id: 'w4', word: 'PIAZZA', displayIt: 'piazza', translationPl: 'plac' },
      { id: 'w5', word: 'TIPICO', displayIt: 'tipico', translationPl: 'typowy / lokalny' },
      { id: 'w6', word: 'NAPOLI', displayIt: 'Napoli', translationPl: 'Neapol' },
      { id: 'w7', word: 'FESTA', displayIt: 'festa', translationPl: 'święto' },
      { id: 'w8', word: 'PIATTO', displayIt: 'piatto', translationPl: 'danie / talerz' },
    ],
  },
  {
    id: 'ws-50',
    number: 50,
    moduleId: 'mod-12',
    titlePl: 'Finał Arrakis: Idiomy i Gest',
    themePl: 'Żywy język konwersacji na poziomie B2',
    difficulty: 'Trudny',
    rows: 9,
    cols: 9,
    allowDiagonal: true,
    allowReverse: true,
    xpReward: 40,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'BOCCA', displayIt: 'bocca', translationPl: 'usta / paszcza' },
      { id: 'w2', word: 'LUPO', displayIt: 'lupo', translationPl: 'wilk' },
      { id: 'w3', word: 'CREPI', displayIt: 'crepi!', translationPl: 'nie dziękuję! (na życzenie)' },
      { id: 'w4', word: 'GRANDE', displayIt: 'grande', translationPl: 'świetnie / wielki' },
      { id: 'w5', word: 'NUVOLE', displayIt: 'nuvole', translationPl: 'chmury' },
      { id: 'w6', word: 'FIGURA', displayIt: 'figura', translationPl: 'wrażenie / styl' },
      { id: 'w7', word: 'STAMMI', displayIt: 'stammi', translationPl: 'trzymaj mi się' },
      { id: 'w8', word: 'SENTIRE', displayIt: 'sentire', translationPl: 'słyszeć / dzwonić' },
    ],
  },
];

function createSeededRng(seedStr: string): () => number {
  let state = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    state ^= seedStr.charCodeAt(i);
    state = Math.imul(state, 16777619);
  }
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getAllowedDirections(level: WordSearchLevel): Array<[number, number]> {
  const dirs: Array<[number, number]> = [
    [0, 1], // right
    [1, 0], // down
  ];
  if (level.allowDiagonal) {
    dirs.push([1, 1], [1, -1]);
  }
  if (level.allowReverse) {
    dirs.push([0, -1], [-1, 0]);
    if (level.allowDiagonal) {
      dirs.push([-1, -1], [-1, 1]);
    }
  }
  return dirs;
}

export function buildWordSearchBoard(level: WordSearchLevel): BuiltWordSearchBoard {
  const sortedWords = [...level.words].sort((a, b) => b.word.length - a.word.length);
  const dirs = getAllowedDirections(level);

  for (let attempt = 0; attempt < 24; attempt += 1) {
    const rng = createSeededRng(`${level.id}-seed-${attempt}`);
    const grid: Array<Array<string | null>> = Array.from({ length: level.rows }, () =>
      Array.from({ length: level.cols }, () => null)
    );
    const placements: PlacedWord[] = [];
    let allPlaced = true;

    for (let wIdx = 0; wIdx < sortedWords.length; wIdx += 1) {
      const def = sortedWords[wIdx];
      const candidates: Array<{ r: number; c: number; dr: number; dc: number; overlap: number }> = [];

      for (const [dr, dc] of dirs) {
        for (let r = 0; r < level.rows; r += 1) {
          for (let c = 0; c < level.cols; c += 1) {
            const endR = r + dr * (def.word.length - 1);
            const endC = c + dc * (def.word.length - 1);
            if (endR < 0 || endR >= level.rows || endC < 0 || endC >= level.cols) {
              continue;
            }
            let fits = true;
            let overlap = 0;
            for (let i = 0; i < def.word.length; i += 1) {
              const cell = grid[r + dr * i][c + dc * i];
              if (cell !== null) {
                if (cell !== def.word[i]) {
                  fits = false;
                  break;
                }
                overlap += 1;
              }
            }
            if (fits) {
              candidates.push({ r, c, dr, dc, overlap });
            }
          }
        }
      }

      if (candidates.length === 0) {
        allPlaced = false;
        break;
      }

      // Prefer moderate variety across directions + occasional clean overlaps
      const shuffled = [...candidates].sort((a, b) => {
        const scoreA = a.overlap * 0.4 + rng();
        const scoreB = b.overlap * 0.4 + rng();
        return scoreB - scoreA;
      });
      const chosen = shuffled[0];
      const coords: GridCoord[] = [];
      for (let i = 0; i < def.word.length; i += 1) {
        const rr = chosen.r + chosen.dr * i;
        const cc = chosen.c + chosen.dc * i;
        grid[rr][cc] = def.word[i];
        coords.push({ row: rr, col: cc });
      }
      placements.push({
        def,
        coords,
        dirRow: chosen.dr,
        dirCol: chosen.dc,
      });
    }

    if (allPlaced) {
      const fillRng = createSeededRng(`${level.id}-fill-${attempt}`);
      const filledGrid: string[][] = grid.map((row) =>
        row.map(
          (cell) =>
            cell ??
            ITALIAN_FILL_LETTERS[Math.floor(fillRng() * ITALIAN_FILL_LETTERS.length)]
        )
      );
      // Order placements consistently back to level.words order
      const byId = new Map(placements.map((p) => [p.def.id, p]));
      const orderedPlacements = level.words
        .map((w) => byId.get(w.id))
        .filter((p): p is PlacedWord => Boolean(p));
      return {
        level,
        grid: filledGrid,
        placements: orderedPlacements,
      };
    }
  }

  throw new Error(`Failed to construct word search board for level ${level.id}`);
}

export function getSnappedLineCoords(
  start: GridCoord,
  target: GridCoord,
  rows: number,
  cols: number
): GridCoord[] {
  const drRaw = target.row - start.row;
  const dcRaw = target.col - start.col;
  if (drRaw === 0 && dcRaw === 0) {
    return [{ row: start.row, col: start.col }];
  }

  const absR = Math.abs(drRaw);
  const absC = Math.abs(dcRaw);
  let stepR = 0;
  let stepC = 0;
  let steps = 0;

  if (absR === 0) {
    stepC = Math.sign(dcRaw);
    steps = absC;
  } else if (absC === 0) {
    stepR = Math.sign(drRaw);
    steps = absR;
  } else {
    // Snap smoothly toward nearest 45-degree or cardinal axis so mobile drags feel natural
    const ratio = absR / absC;
    if (ratio >= 0.45 && ratio <= 2.2) {
      stepR = Math.sign(drRaw);
      stepC = Math.sign(dcRaw);
      steps = Math.max(absR, absC);
    } else if (absR > absC) {
      stepR = Math.sign(drRaw);
      steps = absR;
    } else {
      stepC = Math.sign(dcRaw);
      steps = absC;
    }
  }

  const result: GridCoord[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const r = start.row + stepR * i;
    const c = start.col + stepC * i;
    if (r < 0 || r >= rows || c < 0 || c >= cols) {
      break;
    }
    result.push({ row: r, col: c });
  }
  return result;
}

export function matchSelectionToWord(
  board: BuiltWordSearchBoard,
  selectedCoords: GridCoord[],
  foundWordIds: readonly string[]
): PlacedWord | null {
  if (selectedCoords.length < 2) return null;
  const selectedForward = selectedCoords
    .map((coord) => board.grid[coord.row]?.[coord.col] ?? '')
    .join('');
  const selectedBackward = selectedForward.split('').reverse().join('');

  for (const placement of board.placements) {
    if (foundWordIds.includes(placement.def.id)) continue;
    if (placement.coords.length !== selectedCoords.length) continue;

    const exactSameCells = placement.coords.every(
      (c, idx) => c.row === selectedCoords[idx].row && c.col === selectedCoords[idx].col
    );
    const reverseSameCells = placement.coords.every(
      (c, idx) =>
        c.row === selectedCoords[selectedCoords.length - 1 - idx].row &&
        c.col === selectedCoords[selectedCoords.length - 1 - idx].col
    );

    if (exactSameCells || reverseSameCells) {
      return placement;
    }

    // Fallback if same word appears incidentally elsewhere on valid straight grid line
    if (selectedForward === placement.def.word || selectedBackward === placement.def.word) {
      return {
        ...placement,
        coords: [...selectedCoords],
      };
    }
  }
  return null;
}

function describeDirectionPl(dr: number, dc: number): string {
  if (dr === 0 && dc === 1) return 'poziomo w prawo';
  if (dr === 0 && dc === -1) return 'poziomo w lewo';
  if (dr === 1 && dc === 0) return 'pionowo w dół';
  if (dr === -1 && dc === 0) return 'pionowo w górę';
  return 'po skosie';
}

export function getWordSearchHint(
  board: BuiltWordSearchBoard,
  foundWordIds: readonly string[],
  tier: 1 | 2 | 3
): WordSearchHintResult | null {
  const remaining = board.placements.filter((p) => !foundWordIds.includes(p.def.id));
  if (remaining.length === 0) return null;
  const target = remaining[0];
  const directionLabel = describeDirectionPl(target.dirRow, target.dirCol);

  if (tier === 1) {
    return {
      wordId: target.def.id,
      tier: 1,
      messagePl: `Szukaj „${target.def.displayIt}” (${target.def.translationPl}) — ułożone ${directionLabel}.`,
    };
  }
  if (tier === 2) {
    const first = target.coords[0];
    return {
      wordId: target.def.id,
      tier: 2,
      messagePl: `Pierwsza litera słowa „${target.def.displayIt}” została podświetlona na planszy (${directionLabel}).`,
      highlightCoord: first,
    };
  }
  return {
    wordId: target.def.id,
    tier: 3,
    messagePl: `Odkryto słowo „${target.def.displayIt}” (${target.def.translationPl})!`,
    highlightCoord: target.coords[0],
    revealWordCoords: target.coords,
  };
}
