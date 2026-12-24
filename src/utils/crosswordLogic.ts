import { CharacterId } from './characterLogic';

export type CrosswordDirection = 'across' | 'down';
export type CrosswordDifficulty = 'Łatwy' | 'Średni' | 'Trudny';

export interface CrosswordWordDef {
  id: string;
  word: string; // Uppercase A-Z normalized
  displayIt: string;
  translationPl: string;
  cluePl: string;
  row: number;
  col: number;
  dir: CrosswordDirection;
}

export interface CrosswordLevel {
  id: string;
  moduleId: string;
  number: number;
  titlePl: string;
  themePl: string;
  difficulty: CrosswordDifficulty;
  rows: number;
  cols: number;
  xpReward: number;
  companion: CharacterId;
  words: CrosswordWordDef[];
}

export interface CrosswordCellMeta {
  row: number;
  col: number;
  expectedLetter: string;
  wordIds: string[];
  clueNumber: number | null;
}

export interface BuiltCrosswordBoard {
  level: CrosswordLevel;
  cells: Array<Array<CrosswordCellMeta | null>>;
  numberedWords: Array<CrosswordWordDef & { clueNumber: number }>;
}

export const CROSSWORD_LEVELS: CrosswordLevel[] = [
  {
    id: 'cw-1',
    moduleId: 'mod-1',
    number: 1,
    titlePl: 'Włoski Bar',
    themePl: 'Kawa, woda i włoskie napoje',
    difficulty: 'Łatwy',
    rows: 7,
    cols: 7,
    xpReward: 20,
    companion: 'marco',
    words: [
      {
        id: 'w1',
        word: 'CAFFE',
        displayIt: 'caffè',
        translationPl: 'kawa',
        cluePl: 'Poranna włoska kawa (5)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'ACQUA',
        displayIt: 'acqua',
        translationPl: 'woda',
        cluePl: 'Woda do picia w barze (5)',
        row: 0,
        col: 1,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'SUCCO',
        displayIt: 'succo',
        translationPl: 'sok',
        cluePl: 'Owocowy napój, np. pomarańczowy (5)',
        row: 3,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'OLIO',
        displayIt: 'olio',
        translationPl: 'oliwa',
        cluePl: 'Oliwa z oliwek do sałatki (4)',
        row: 3,
        col: 4,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'VINO',
        displayIt: 'vino',
        translationPl: 'wino',
        cluePl: 'Włoski trunek z winogron (4)',
        row: 5,
        col: 3,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-2',
    moduleId: 'mod-1',
    number: 2,
    titlePl: 'Pierwsze Powitania',
    themePl: 'Grzeczność i rozmowa na co dzień',
    difficulty: 'Łatwy',
    rows: 7,
    cols: 9,
    xpReward: 20,
    companion: 'sofia',
    words: [
      {
        id: 'w1',
        word: 'GRAZIE',
        displayIt: 'grazie',
        translationPl: 'dziękuję',
        cluePl: 'Mówisz, gdy ktoś Ci pomoże (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'AMICO',
        displayIt: 'amico',
        translationPl: 'przyjaciel',
        cluePl: 'Bliski kolega lub przyjaciel (5)',
        row: 0,
        col: 2,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'CIAO',
        displayIt: 'ciao',
        translationPl: 'cześć',
        cluePl: 'Nieformalne powitanie i pożegnanie (4)',
        row: 3,
        col: 2,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'ORSO',
        displayIt: 'orso',
        translationPl: 'niedźwiedź',
        cluePl: 'Duże zwierzę (i maskotka Bruno!) (4)',
        row: 3,
        col: 5,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'NOTTE',
        displayIt: 'notte',
        translationPl: 'noc',
        cluePl: 'Pora na sen — „Buona ___!” (5)',
        row: 6,
        col: 4,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-3',
    moduleId: 'mod-1',
    number: 3,
    titlePl: 'Rodzina w Domu',
    themePl: 'Bliscy i pokrewieństwo',
    difficulty: 'Łatwy',
    rows: 6,
    cols: 8,
    xpReward: 20,
    companion: 'nonna',
    words: [
      {
        id: 'w1',
        word: 'PADRE',
        displayIt: 'padre',
        translationPl: 'ojciec',
        cluePl: 'Tata po włosku (5)',
        row: 0,
        col: 3,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'AMORE',
        displayIt: 'amore',
        translationPl: 'miłość',
        cluePl: 'Gorące uczucie w rodzinie (5)',
        row: 0,
        col: 4,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'NONNO',
        displayIt: 'nonno',
        translationPl: 'dziadek',
        cluePl: 'Dziadek opowiadający historie (5)',
        row: 2,
        col: 3,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'MADRE',
        displayIt: 'madre',
        translationPl: 'matka',
        cluePl: 'Mama po włosku (5)',
        row: 4,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w5',
        word: 'NOME',
        displayIt: 'nome',
        translationPl: 'imię',
        cluePl: 'Jak masz na ___? („Come ti chiami?”) (4)',
        row: 2,
        col: 6,
        dir: 'down',
      },
    ],
  },
  {
    id: 'cw-4',
    moduleId: 'mod-3',
    number: 4,
    titlePl: 'Liczby 1–10',
    themePl: 'Liczenie i proste rachunki',
    difficulty: 'Łatwy',
    rows: 8,
    cols: 7,
    xpReward: 20,
    companion: 'valeria',
    words: [
      {
        id: 'w1',
        word: 'CINQUE',
        displayIt: 'cinque',
        translationPl: 'pięć',
        cluePl: 'Liczba 5 po włosku (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'NOVE',
        displayIt: 'nove',
        translationPl: 'dziewięć',
        cluePl: 'Liczba 9 po włosku (4)',
        row: 0,
        col: 2,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'DIECI',
        displayIt: 'dieci',
        translationPl: 'dziesięć',
        cluePl: 'Liczba 10 po włosku (5)',
        row: 3,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'CENTO',
        displayIt: 'cento',
        translationPl: 'sto',
        cluePl: 'Liczba 100 po włosku (5)',
        row: 3,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'UNO',
        displayIt: 'uno',
        translationPl: 'jeden',
        cluePl: 'Pierwsza liczba naturalna (3)',
        row: 5,
        col: 2,
        dir: 'across',
      },
      {
        id: 'w6',
        word: 'OTTO',
        displayIt: 'otto',
        translationPl: 'osiem',
        cluePl: 'Liczba 8 po włosku (4)',
        row: 7,
        col: 0,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-5',
    moduleId: 'mod-3',
    number: 5,
    titlePl: 'Kolory i Barwy',
    themePl: 'Paleta barw pustyni',
    difficulty: 'Średni',
    rows: 7,
    cols: 8,
    xpReward: 25,
    companion: 'chiara',
    words: [
      {
        id: 'w1',
        word: 'BIANCO',
        displayIt: 'bianco',
        translationPl: 'biały',
        cluePl: 'Kolor śniegu i mleka (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'NERO',
        displayIt: 'nero',
        translationPl: 'czarny',
        cluePl: 'Kolor nocy lub mocnego espresso (4)',
        row: 0,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'VERDE',
        displayIt: 'verde',
        translationPl: 'zielony',
        cluePl: 'Kolor liści i oazy (5)',
        row: 2,
        col: 1,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'VIOLA',
        displayIt: 'viola',
        translationPl: 'fioletowy',
        cluePl: 'Kolor lawendy i ametystu (5)',
        row: 2,
        col: 1,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'ARANCIO',
        displayIt: 'arancio',
        translationPl: 'pomarańczowy',
        cluePl: 'Kolor przyprawy melanż i cytrusów (7)',
        row: 6,
        col: 1,
        dir: 'across',
      },
      {
        id: 'w6',
        word: 'ROSSO',
        displayIt: 'rosso',
        translationPl: 'czerwony',
        cluePl: 'Kolor dojrzałego pomidora (5)',
        row: 2,
        col: 7,
        dir: 'down',
      },
    ],
  },
  {
    id: 'cw-6',
    moduleId: 'mod-4',
    number: 6,
    titlePl: 'Włoska Kuchnia',
    themePl: 'Dania i składniki',
    difficulty: 'Średni',
    rows: 8,
    cols: 8,
    xpReward: 25,
    companion: 'luca',
    words: [
      {
        id: 'w1',
        word: 'PASTA',
        displayIt: 'pasta',
        translationPl: 'makaron',
        cluePl: 'Podstawa włoskiego obiadu (5)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'PESCE',
        displayIt: 'pesce',
        translationPl: 'ryba',
        cluePl: 'Świeże danie z morza (5)',
        row: 0,
        col: 0,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'TORTA',
        displayIt: 'torta',
        translationPl: 'ciasto / tort',
        cluePl: 'Słodki wypiek na deser (5)',
        row: 0,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w4',
        word: 'RISO',
        displayIt: 'riso',
        translationPl: 'ryż',
        cluePl: 'Białe ziarna do risotto (4)',
        row: 2,
        col: 3,
        dir: 'across',
      },
      {
        id: 'w5',
        word: 'ACETO',
        displayIt: 'aceto',
        translationPl: 'ocet',
        cluePl: 'Balsamiczny dodatek do sałatek (5)',
        row: 4,
        col: 3,
        dir: 'across',
      },
      {
        id: 'w6',
        word: 'OLIO',
        displayIt: 'olio',
        translationPl: 'oliwa',
        cluePl: 'Tłuszcz tłoczony z oliwek (4)',
        row: 4,
        col: 7,
        dir: 'down',
      },
    ],
  },
  {
    id: 'cw-7',
    moduleId: 'mod-5',
    number: 7,
    titlePl: 'Zwierzęta Świata',
    themePl: 'Pupile i dzika fauna',
    difficulty: 'Średni',
    rows: 8,
    cols: 7,
    xpReward: 25,
    companion: 'fennec',
    words: [
      {
        id: 'w1',
        word: 'GATTO',
        displayIt: 'gatto',
        translationPl: 'kot',
        cluePl: 'Mruczący domowy pupil (5)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'ORSO',
        displayIt: 'orso',
        translationPl: 'niedźwiedź',
        cluePl: 'Duże zwierzę lubiące miód (4)',
        row: 0,
        col: 4,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'LUPO',
        displayIt: 'lupo',
        translationPl: 'wilk',
        cluePl: 'Dziki drapieżnik w lesie (4)',
        row: 3,
        col: 1,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'LEONE',
        displayIt: 'leone',
        translationPl: 'lew',
        cluePl: 'Król sawanny z wielką grzywą (5)',
        row: 3,
        col: 1,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'VOLPE',
        displayIt: 'volpe',
        translationPl: 'lis',
        cluePl: 'Sprytne rude zwierzę pustynne (5)',
        row: 5,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w6',
        word: 'PESCE',
        displayIt: 'pesce',
        translationPl: 'ryba',
        cluePl: 'Pływa w morzu (5)',
        row: 7,
        col: 0,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-8',
    moduleId: 'mod-7',
    number: 8,
    titlePl: 'W Domu',
    themePl: 'Meble i pomieszczenia',
    difficulty: 'Średni',
    rows: 7,
    cols: 8,
    xpReward: 25,
    companion: 'bram',
    words: [
      {
        id: 'w1',
        word: 'TAVOLO',
        displayIt: 'tavolo',
        translationPl: 'stół',
        cluePl: 'Mebel, przy którym jemy posiłki (6)',
        row: 0,
        col: 2,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'LETTO',
        displayIt: 'letto',
        translationPl: 'łóżko',
        cluePl: 'Wygodny mebel w sypialni (5)',
        row: 0,
        col: 6,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'BAGNO',
        displayIt: 'bagno',
        translationPl: 'łazienka',
        cluePl: 'Pomieszczenie z prysznicem (5)',
        row: 4,
        col: 2,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'SALA',
        displayIt: 'sala',
        translationPl: 'salon / sala',
        cluePl: 'Duży pokój gościnny (4)',
        row: 3,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'CASA',
        displayIt: 'casa',
        translationPl: 'dom',
        cluePl: 'Miejsce, w którym mieszkasz (4)',
        row: 6,
        col: 0,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-9',
    moduleId: 'mod-2',
    number: 9,
    titlePl: 'Spacer po Mieście',
    themePl: 'Zabytki i ulice Włoch',
    difficulty: 'Średni',
    rows: 7,
    cols: 8,
    xpReward: 25,
    companion: 'stilgar',
    words: [
      {
        id: 'w1',
        word: 'PIAZZA',
        displayIt: 'piazza',
        translationPl: 'plac',
        cluePl: 'Główny rynek we włoskim mieście (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'PONTE',
        displayIt: 'ponte',
        translationPl: 'most',
        cluePl: 'Przeprawa nad rzeką (5)',
        row: 0,
        col: 0,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'TORRE',
        displayIt: 'torre',
        translationPl: 'wieża',
        cluePl: 'Krzywa budowla w Pizie (5)',
        row: 3,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'ROMA',
        displayIt: 'Roma',
        translationPl: 'Rzym',
        cluePl: 'Stolica Włoch (4)',
        row: 3,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'BANCA',
        displayIt: 'banca',
        translationPl: 'bank',
        cluePl: 'Instytucja finansowa w centrum (5)',
        row: 6,
        col: 2,
        dir: 'across',
      },
      {
        id: 'w6',
        word: 'STRADA',
        displayIt: 'strada',
        translationPl: 'ulica / droga',
        cluePl: 'Miejska arteria dla pieszych i aut (6)',
        row: 1,
        col: 6,
        dir: 'down',
      },
    ],
  },
  {
    id: 'cw-10',
    moduleId: 'mod-2',
    number: 10,
    titlePl: 'Na Targu Owoców',
    themePl: 'Świeże owoce i warzywa',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    xpReward: 25,
    companion: 'dalia',
    words: [
      {
        id: 'w1',
        word: 'BANANA',
        displayIt: 'banana',
        translationPl: 'banan',
        cluePl: 'Żółty zakrzywiony owoc (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'ARANCIA',
        displayIt: 'arancia',
        translationPl: 'pomarańcza',
        cluePl: 'Soczysty cytrus na świeży sok (7)',
        row: 0,
        col: 1,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'CAROTA',
        displayIt: 'carota',
        translationPl: 'marchewka',
        cluePl: 'Chrupiące pomarańczowe warzywo (6)',
        row: 2,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'OLIVA',
        displayIt: 'oliva',
        translationPl: 'oliwka',
        cluePl: 'Mały zielony lub czarny owoc z południa (5)',
        row: 2,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'ANANAS',
        displayIt: 'ananas',
        translationPl: 'ananas',
        cluePl: 'Tropikalny owoc w kolczastej skórce (6)',
        row: 6,
        col: 1,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-11',
    moduleId: 'mod-6',
    number: 11,
    titlePl: 'Podróż przez Arrakis',
    themePl: 'Pociągi, statki i loty',
    difficulty: 'Trudny',
    rows: 7,
    cols: 7,
    xpReward: 30,
    companion: 'falcon',
    words: [
      {
        id: 'w1',
        word: 'TRENO',
        displayIt: 'treno',
        translationPl: 'pociąg',
        cluePl: 'Jedzie po torach z miasta do miasta (5)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'NAVE',
        displayIt: 'nave',
        translationPl: 'statek',
        cluePl: 'Duży pojazd płynący po morzu (4)',
        row: 0,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'AEREO',
        displayIt: 'aereo',
        translationPl: 'samolot',
        cluePl: 'Lata wysoko między kontynentami (5)',
        row: 3,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'AUTO',
        displayIt: 'auto',
        translationPl: 'samochód',
        cluePl: 'Czterokołowy pojazd osobowy (4)',
        row: 3,
        col: 0,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'HOTEL',
        displayIt: 'hotel',
        translationPl: 'hotel',
        cluePl: 'Miejsce noclegowe podczas podróży (5)',
        row: 2,
        col: 4,
        dir: 'down',
      },
      {
        id: 'w6',
        word: 'VOLO',
        displayIt: 'volo',
        translationPl: 'lot',
        cluePl: 'Podróż samolotem lub ptaka (4)',
        row: 6,
        col: 2,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-12',
    moduleId: 'mod-2',
    number: 12,
    titlePl: 'Szkoła i Nauka',
    themePl: 'Przedmioty i zajęcia ucznia',
    difficulty: 'Trudny',
    rows: 7,
    cols: 7,
    xpReward: 30,
    companion: 'valeria',
    words: [
      {
        id: 'w1',
        word: 'SCUOLA',
        displayIt: 'scuola',
        translationPl: 'szkoła',
        cluePl: 'Budynek, w którym uczą się uczniowie (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'STUDIO',
        displayIt: 'studio',
        translationPl: 'nauka',
        cluePl: 'Pilne zgłębianie wiedzy (6)',
        row: 0,
        col: 0,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'ORARIO',
        displayIt: 'orario',
        translationPl: 'plan lekcji / rozkład',
        cluePl: 'Godziny zajęć lub pociągów (6)',
        row: 5,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'LIBRO',
        displayIt: 'libro',
        translationPl: 'książka',
        cluePl: 'Czytasz ją na lekcjach lub przed snem (5)',
        row: 2,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w5',
        word: 'VOTO',
        displayIt: 'voto',
        translationPl: 'ocena / stopień',
        cluePl: 'Wynik sprawdzianu w dzienniku (4)',
        row: 6,
        col: 2,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-13',
    moduleId: 'mod-4',
    number: 13,
    titlePl: 'Pogoda i Natura',
    themePl: 'Niebo, wiatr i morze',
    difficulty: 'Trudny',
    rows: 8,
    cols: 7,
    xpReward: 30,
    companion: 'chiara',
    words: [
      {
        id: 'w1',
        word: 'NUVOLA',
        displayIt: 'nuvola',
        translationPl: 'chmura',
        cluePl: 'Biała lub deszczowa na niebie (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'VENTO',
        displayIt: 'vento',
        translationPl: 'wiatr',
        cluePl: 'Powietrze w ruchu nad wydmami (5)',
        row: 0,
        col: 2,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'NEVE',
        displayIt: 'neve',
        translationPl: 'śnieg',
        cluePl: 'Biały puch padający zimą (4)',
        row: 2,
        col: 2,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'SOLE',
        displayIt: 'sole',
        translationPl: 'słońce',
        cluePl: 'Świeci na bezchmurnym niebie (4)',
        row: 4,
        col: 1,
        dir: 'across',
      },
      {
        id: 'w5',
        word: 'LAGO',
        displayIt: 'lago',
        translationPl: 'jezioro',
        cluePl: 'Spokojny zbiornik wodny w górach (4)',
        row: 4,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w6',
        word: 'ONDA',
        displayIt: 'onda',
        translationPl: 'fala',
        cluePl: 'Ruch wody na morzu lub piasku pustyni (4)',
        row: 7,
        col: 3,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-14',
    moduleId: 'mod-2',
    number: 14,
    titlePl: 'Garderoba Włoska',
    themePl: 'Ubrania i dodatki',
    difficulty: 'Trudny',
    rows: 7,
    cols: 8,
    xpReward: 30,
    companion: 'sofia',
    words: [
      {
        id: 'w1',
        word: 'GIACCA',
        displayIt: 'giacca',
        translationPl: 'kurtka / marynarka',
        cluePl: 'Zakładasz ją, gdy robi się chłodniej (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'CAMICIA',
        displayIt: 'camicia',
        translationPl: 'koszula',
        cluePl: 'Elegancka góra garderoby z kołnierzykiem (7)',
        row: 0,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'MODA',
        displayIt: 'moda',
        translationPl: 'moda',
        cluePl: 'Włoski styl znany w Mediolanie (4)',
        row: 2,
        col: 3,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'SCARPA',
        displayIt: 'scarpa',
        translationPl: 'but',
        cluePl: 'Pojedynczy element obuwia (6)',
        row: 4,
        col: 2,
        dir: 'across',
      },
      {
        id: 'w5',
        word: 'GUANTO',
        displayIt: 'guanto',
        translationPl: 'rękawiczka',
        cluePl: 'Chroni dłoń w chłodny dzień (6)',
        row: 6,
        col: 1,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-15',
    moduleId: 'mod-11',
    number: 15,
    titlePl: 'Mistrz Słownictwa',
    themePl: 'Przymiotniki i nastroje',
    difficulty: 'Trudny',
    rows: 8,
    cols: 7,
    xpReward: 35,
    companion: 'panda',
    words: [
      {
        id: 'w1',
        word: 'GRANDE',
        displayIt: 'grande',
        translationPl: 'duży / wielki',
        cluePl: 'Przeciwieństwo słowa „piccolo” (6)',
        row: 0,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w2',
        word: 'NUOVO',
        displayIt: 'nuovo',
        translationPl: 'nowy',
        cluePl: 'Świeży, dopiero co kupiony (5)',
        row: 0,
        col: 3,
        dir: 'down',
      },
      {
        id: 'w3',
        word: 'FORTE',
        displayIt: 'forte',
        translationPl: 'silny / mocny',
        cluePl: 'Posiadający dużo siły (5)',
        row: 2,
        col: 2,
        dir: 'across',
      },
      {
        id: 'w4',
        word: 'CARO',
        displayIt: 'caro',
        translationPl: 'drogi / bliski sercu',
        cluePl: 'Kosztowny lub bardzo serdeczny (4)',
        row: 4,
        col: 0,
        dir: 'across',
      },
      {
        id: 'w5',
        word: 'TRISTE',
        displayIt: 'triste',
        translationPl: 'smutny',
        cluePl: 'Przeciwieństwo słowa „felice” (6)',
        row: 2,
        col: 5,
        dir: 'down',
      },
      {
        id: 'w6',
        word: 'DOLCE',
        displayIt: 'dolce',
        translationPl: 'słodki / łagodny',
        cluePl: 'Smak miodu, ciasta i deseru (5)',
        row: 7,
        col: 1,
        dir: 'across',
      },
    ],
  },
  {
    id: 'cw-16',
    moduleId: 'mod-6',
    number: 16,
    titlePl: 'Na Dworcu i w Podróży',
    themePl: 'Perony, rozkłady i kierunki',
    difficulty: 'Średni',
    rows: 6,
    cols: 9,
    xpReward: 25,
    companion: 'falcon',
    words: [
      { id: 'w1', word: 'BINARIO', displayIt: 'binario', translationPl: 'peron / tor', cluePl: 'Miejsce, z którego odjeżdża pociąg (7)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'ARRIVO', displayIt: 'arrivo', translationPl: 'przyjazd / przylot', cluePl: 'Moment dotarcia do celu podróży (6)', row: 0, col: 3, dir: 'down' },
      { id: 'w3', word: 'CORSA', displayIt: 'corsa', translationPl: 'kurs / przejazd', cluePl: 'Pojedynczy kurs autobusu lub metra (5)', row: 2, col: 1, dir: 'across' },
      { id: 'w4', word: 'CODA', displayIt: 'coda', translationPl: 'kolejka', cluePl: 'Stanie w długim rzędzie przed kasą (4)', row: 2, col: 1, dir: 'down' },
      { id: 'w5', word: 'ITALIA', displayIt: 'Italia', translationPl: 'Włochy', cluePl: 'Słoneczny kraj na Półwyspie Apenińskim (6)', row: 0, col: 5, dir: 'down' },
      { id: 'w6', word: 'ORARIO', displayIt: 'orario', translationPl: 'rozkład jazdy', cluePl: 'Tablica z godzinami odjazdów (6)', row: 5, col: 3, dir: 'across' },
    ],
  },
  {
    id: 'cw-17',
    moduleId: 'mod-9',
    number: 17,
    titlePl: 'Praca i Zespół',
    themePl: 'Biuro, obowiązki i terminy',
    difficulty: 'Średni',
    rows: 7,
    cols: 8,
    xpReward: 25,
    companion: 'stilgar',
    words: [
      { id: 'w1', word: 'LAVORO', displayIt: 'lavoro', translationPl: 'praca', cluePl: 'Codzienne zajęcie zawodowe (6)', row: 0, col: 1, dir: 'across' },
      { id: 'w2', word: 'AVVISO', displayIt: 'avviso', translationPl: 'komunikat / ogłoszenie', cluePl: 'Ważna informacja wywieszona w firmie (6)', row: 0, col: 2, dir: 'down' },
      { id: 'w3', word: 'VISITA', displayIt: 'visita', translationPl: 'wizyta / spotkanie', cluePl: 'Odwiedziny klienta lub gościa w biurze (6)', row: 2, col: 2, dir: 'across' },
      { id: 'w4', word: 'TEMPO', displayIt: 'tempo', translationPl: 'czas', cluePl: 'Mija szybko przed terminem projektu (5)', row: 2, col: 6, dir: 'down' },
      { id: 'w5', word: 'CAPO', displayIt: 'capo', translationPl: 'szef', cluePl: 'Osoba kierująca całym zespołem (4)', row: 6, col: 3, dir: 'across' },
      { id: 'w6', word: 'TESI', displayIt: 'tesi', translationPl: 'teza / praca dyplomowa', cluePl: 'Główna myśl prezentowana na spotkaniu (4)', row: 4, col: 0, dir: 'across' },
    ],
  },
  {
    id: 'cw-18',
    moduleId: 'mod-10',
    number: 18,
    titlePl: 'Plany i Opinie',
    themePl: 'Marzenia, pomysły i osądy',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    xpReward: 25,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'PIANO', displayIt: 'piano', translationPl: 'plan', cluePl: 'Szczegółowy zamysł działania na przyszłość (5)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'IDEA', displayIt: 'idea', translationPl: 'pomysł', cluePl: 'Świetna myśl wpadająca do głowy (4)', row: 0, col: 1, dir: 'down' },
      { id: 'w3', word: 'VERO', displayIt: 'vero', translationPl: 'prawdziwy', cluePl: 'Zgodny z faktami — „È ___!” (4)', row: 2, col: 0, dir: 'across' },
      { id: 'w4', word: 'OPERA', displayIt: 'opera', translationPl: 'dzieło', cluePl: 'Ukończone dzieło sztuki lub projekt (5)', row: 2, col: 3, dir: 'down' },
      { id: 'w5', word: 'PENSO', displayIt: 'penso', translationPl: 'myślę', cluePl: 'Pierwsza osoba czasownika „pensare” (5)', row: 4, col: 2, dir: 'across' },
      { id: 'w6', word: 'SOGNO', displayIt: 'sogno', translationPl: 'sen / marzenie', cluePl: 'Wielkie pragnienie lub nocne widzenie (5)', row: 0, col: 6, dir: 'down' },
      { id: 'w7', word: 'BRAVO', displayIt: 'bravo', translationPl: 'świetny / zdolny', cluePl: 'Pochwała dla kogoś zdolnego (5)', row: 6, col: 1, dir: 'across' },
    ],
  },
  {
    id: 'cw-19',
    moduleId: 'mod-4',
    number: 19,
    titlePl: 'W Restauracji',
    themePl: 'Zamawianie posiłków i rachunek',
    difficulty: 'Średni',
    rows: 7,
    cols: 8,
    xpReward: 25,
    companion: 'luca',
    words: [
      { id: 'w1', word: 'CONTO', displayIt: 'conto', translationPl: 'rachunek', cluePl: 'Prosisz o niego po skończonej kolacji (5)', row: 0, col: 2, dir: 'across' },
      { id: 'w2', word: 'ORDINE', displayIt: 'ordine', translationPl: 'zamówienie', cluePl: 'Lista dań, które zamawiasz u kelnera (6)', row: 0, col: 3, dir: 'down' },
      { id: 'w3', word: 'DOLCE', displayIt: 'dolce', translationPl: 'deser', cluePl: 'Słodkie zakończenie posiłku (5)', row: 2, col: 3, dir: 'across' },
      { id: 'w4', word: 'CARNE', displayIt: 'carne', translationPl: 'mięso', cluePl: 'Główne danie z grilla lub pieca (5)', row: 2, col: 6, dir: 'down' },
      { id: 'w5', word: 'VINO', displayIt: 'vino', translationPl: 'wino', cluePl: 'Czerwony lub biały trunek do obiadu (4)', row: 4, col: 1, dir: 'across' },
      { id: 'w6', word: 'PANE', displayIt: 'pane', translationPl: 'chleb', cluePl: 'Świeże pieczywo podawane na stół (4)', row: 5, col: 0, dir: 'across' },
    ],
  },
  {
    id: 'cw-20',
    moduleId: 'mod-5',
    number: 20,
    titlePl: 'U Lekarza i w Aptece',
    themePl: 'Zdrowie, objawy i leczenie',
    difficulty: 'Trudny',
    rows: 7,
    cols: 8,
    xpReward: 30,
    companion: 'chiara',
    words: [
      { id: 'w1', word: 'MEDICO', displayIt: 'medico', translationPl: 'lekarz', cluePl: 'Specjalista przyjmujący pacjentów (6)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'DOLORE', displayIt: 'dolore', translationPl: 'ból', cluePl: 'Nieprzyjemne uczucie w głowie lub plecach (6)', row: 0, col: 2, dir: 'down' },
      { id: 'w3', word: 'MALATO', displayIt: 'malato', translationPl: 'chory', cluePl: 'Osoba z gorączką lub przeziębieniem (6)', row: 2, col: 0, dir: 'across' },
      { id: 'w4', word: 'TOSSE', displayIt: 'tosse', translationPl: 'kaszel', cluePl: 'Częsty objaw podrażnionego gardła (5)', row: 2, col: 4, dir: 'down' },
      { id: 'w5', word: 'PELLE', displayIt: 'pelle', translationPl: 'skóra', cluePl: 'Chronisz ją kremem przed słońcem (5)', row: 6, col: 3, dir: 'across' },
      { id: 'w6', word: 'MALE', displayIt: 'male', translationPl: 'źle / ból', cluePl: 'Mówisz lekarzowi: „Mi fa ___!” (4)', row: 2, col: 0, dir: 'down' },
    ],
  },
  {
    id: 'cw-21',
    moduleId: 'mod-10',
    number: 21,
    titlePl: 'Rozmowa i Emocje',
    themePl: 'Codzienne reakcje i dialogi',
    difficulty: 'Trudny',
    rows: 7,
    cols: 8,
    xpReward: 30,
    companion: 'sofia',
    words: [
      { id: 'w1', word: 'FELICE', displayIt: 'felice', translationPl: 'szczęśliwy', cluePl: 'Pełen radości i uśmiechu (6)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'LIBERO', displayIt: 'libero', translationPl: 'wolny', cluePl: 'Mający wolny czas lub wolne miejsce (6)', row: 0, col: 2, dir: 'down' },
      { id: 'w3', word: 'ECCO', displayIt: 'ecco', translationPl: 'oto / proszę bardzo', cluePl: 'Słówko wymawiane, gdy coś podajesz (4)', row: 3, col: 2, dir: 'across' },
      { id: 'w4', word: 'OGGI', displayIt: 'oggi', translationPl: 'dziś', cluePl: 'Bieżący dzień (4)', row: 3, col: 5, dir: 'down' },
      { id: 'w5', word: 'VITA', displayIt: 'vita', translationPl: 'życie', cluePl: 'Włoskie „La dolce ___” (4)', row: 6, col: 4, dir: 'across' },
      { id: 'w6', word: 'FORTE', displayIt: 'forte', translationPl: 'silny / głośno', cluePl: 'Mocny uścisk albo głośny dźwięk (5)', row: 0, col: 0, dir: 'down' },
    ],
  },
  {
    id: 'cw-22',
    moduleId: 'mod-7',
    number: 22,
    titlePl: 'Wynajem i Umowa',
    themePl: 'Czynsz, podpis i warunki najmu',
    difficulty: 'Średni',
    rows: 8,
    cols: 7,
    xpReward: 30,
    companion: 'bram',
    words: [
      { id: 'w1', word: 'AFFITTO', displayIt: 'affitto', translationPl: 'wynajem / czynsz', cluePl: 'Miesięczna opłata za wynajmowane mieszkanie (7)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'FIRMA', displayIt: 'firma', translationPl: 'podpis', cluePl: 'Składasz go na końcu umowy najmu (5)', row: 0, col: 1, dir: 'down' },
      { id: 'w3', word: 'PREZZO', displayIt: 'prezzo', translationPl: 'cena', cluePl: 'Kwota do zapłaty podana w ogłoszeniu (6)', row: 2, col: 0, dir: 'across' },
      { id: 'w4', word: 'CARTA', displayIt: 'carta', translationPl: 'papier / dokument', cluePl: 'Dokumenty podpisane na piśmie (5)', row: 4, col: 0, dir: 'across' },
      { id: 'w5', word: 'RATA', displayIt: 'rata', translationPl: 'rata', cluePl: 'Cykliczna miesięczna płatność (4)', row: 4, col: 2, dir: 'down' },
      { id: 'w6', word: 'LETTO', displayIt: 'letto', translationPl: 'łóżko', cluePl: 'Podstawowe wyposażenie umeblowanej sypialni (5)', row: 6, col: 0, dir: 'across' },
    ],
  },
  {
    id: 'cw-23',
    moduleId: 'mod-7',
    number: 23,
    titlePl: 'Usterki i Naprawy',
    themePl: 'Awaria w domu i media',
    difficulty: 'Trudny',
    rows: 8,
    cols: 7,
    xpReward: 30,
    companion: 'marco',
    words: [
      { id: 'w1', word: 'GUASTO', displayIt: 'guasto', translationPl: 'awaria / usterka', cluePl: 'Coś w mieszkaniu przestało działać (6)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'ACQUA', displayIt: 'acqua', translationPl: 'woda', cluePl: 'Zimna lub gorąca lecąca z kranu (5)', row: 0, col: 2, dir: 'down' },
      { id: 'w3', word: 'GELO', displayIt: 'gelo', translationPl: 'mróz / chłód', cluePl: 'Kiedy kaloryfery są zupełnie zimne (4)', row: 0, col: 0, dir: 'down' },
      { id: 'w4', word: 'CALDO', displayIt: 'caldo', translationPl: 'ciepły / ciepło', cluePl: 'Gdy ogrzewanie działa bez zarzutu (5)', row: 4, col: 1, dir: 'across' },
      { id: 'w5', word: 'LUCE', displayIt: 'luce', translationPl: 'światło / prąd', cluePl: 'Rachunek za energię elektryczną (4)', row: 4, col: 3, dir: 'down' },
      { id: 'w6', word: 'CUCINA', displayIt: 'cucina', translationPl: 'kuchnia', cluePl: 'Miejsce ze zlewem i kuchenką (6)', row: 6, col: 1, dir: 'across' },
    ],
  },
  {
    id: 'cw-24',
    moduleId: 'mod-7',
    number: 24,
    titlePl: 'Pokoje i Sąsiedzi',
    themePl: 'Rozkład mieszkania i budynku',
    difficulty: 'Średni',
    rows: 7,
    cols: 8,
    xpReward: 25,
    companion: 'nonna',
    words: [
      { id: 'w1', word: 'STANZA', displayIt: 'stanza', translationPl: 'pokój', cluePl: 'Jedno z pomieszczeń w mieszkaniu (6)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'TETTO', displayIt: 'tetto', translationPl: 'dach', cluePl: 'Górne przykrycie całego budynku (5)', row: 0, col: 1, dir: 'down' },
      { id: 'w3', word: 'PORTA', displayIt: 'porta', translationPl: 'drzwi', cluePl: 'Zamykasz je na klucz przy wyjściu (5)', row: 4, col: 0, dir: 'across' },
      { id: 'w4', word: 'SCALA', displayIt: 'scala', translationPl: 'schody / klatka', cluePl: 'Prowadzą na wyższe piętro bez windy (5)', row: 2, col: 4, dir: 'down' },
      { id: 'w5', word: 'SALA', displayIt: 'sala', translationPl: 'salon', cluePl: 'Duży pokój dzienny dla gości (4)', row: 2, col: 4, dir: 'across' },
      { id: 'w6', word: 'CASA', displayIt: 'casa', translationPl: 'dom / mieszkanie', cluePl: 'Twój włoski kąt (4)', row: 6, col: 3, dir: 'across' },
    ],
  },
  {
    id: 'cw-25',
    moduleId: 'mod-8',
    number: 25,
    titlePl: 'Zgubione Dokumenty',
    themePl: 'Komisariat, zguba i zgłoszenie',
    difficulty: 'Trudny',
    rows: 7,
    cols: 8,
    xpReward: 35,
    companion: 'stilgar',
    words: [
      { id: 'w1', word: 'PERDITA', displayIt: 'perdita', translationPl: 'zguba / utrata', cluePl: 'Kiedy zgubisz dokumenty lub portfel (7)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'POLIZIA', displayIt: 'polizia', translationPl: 'policja', cluePl: 'Służba przyjmująca zawiadomienia o zgubie (7)', row: 0, col: 0, dir: 'down' },
      { id: 'w3', word: 'ZAINO', displayIt: 'zaino', translationPl: 'plecak', cluePl: 'Torba noszona na plecach w podróży (5)', row: 4, col: 0, dir: 'across' },
      { id: 'w4', word: 'AIUTO', displayIt: 'aiuto', translationPl: 'pomoc', cluePl: 'Krzyczysz to słowo w nagłej potrzebie (5)', row: 6, col: 0, dir: 'across' },
      { id: 'w5', word: 'ATTO', displayIt: 'atto', translationPl: 'akt / pismo', cluePl: 'Oficjalny dokument sporządzony w urzędzie (4)', row: 0, col: 6, dir: 'down' },
      { id: 'w6', word: 'CARTA', displayIt: 'carta', translationPl: 'karta / dowód', cluePl: '„___ d’identità” — włoski dowód osobisty (5)', row: 2, col: 3, dir: 'across' },
    ],
  },
  {
    id: 'cw-26',
    moduleId: 'mod-8',
    number: 26,
    titlePl: 'Bank i Komisariat',
    themePl: 'Kody PIN, dane i formalności',
    difficulty: 'Trudny',
    rows: 8,
    cols: 8,
    xpReward: 35,
    companion: 'valeria',
    words: [
      { id: 'w1', word: 'BANCA', displayIt: 'banca', translationPl: 'bank', cluePl: 'Instytucja, w której blokujesz zgubioną kartę (5)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'BORSA', displayIt: 'borsa', translationPl: 'torba', cluePl: 'Damska lub podróżna, w której był portfel (5)', row: 0, col: 0, dir: 'down' },
      { id: 'w3', word: 'NOME', displayIt: 'nome', translationPl: 'imię / nazwa', cluePl: 'Pierwsza rubryka każdego formularza (4)', row: 0, col: 2, dir: 'down' },
      { id: 'w4', word: 'MODULO', displayIt: 'modulo', translationPl: 'formularz / druk', cluePl: 'Wniosek, który trzeba wypełnić w urzędzie (6)', row: 2, col: 2, dir: 'across' },
      { id: 'w5', word: 'FURTO', displayIt: 'furto', translationPl: 'kradzież', cluePl: 'Przestępstwo zgłaszane na komisariacie (5)', row: 1, col: 5, dir: 'down' },
      { id: 'w6', word: 'SOLDO', displayIt: 'soldo', translationPl: 'pieniądz / grosz', cluePl: 'Gotówka przechowywana w banku lub portfelu (5)', row: 5, col: 1, dir: 'across' },
      { id: 'w7', word: 'ORARIO', displayIt: 'orario', translationPl: 'godziny otwarcia', cluePl: 'Pora przyjmowania interesantów w urzędzie (6)', row: 2, col: 7, dir: 'down' },
    ],
  },
  {
    id: 'cw-27',
    moduleId: 'mod-8',
    number: 27,
    titlePl: 'Pomoc Drogowa',
    themePl: 'Usterka auta i nocna pomoc',
    difficulty: 'Trudny',
    rows: 8,
    cols: 7,
    xpReward: 35,
    companion: 'falcon',
    words: [
      { id: 'w1', word: 'TARGA', displayIt: 'targa', translationPl: 'tablica rejestracyjna', cluePl: 'Numer pojazdu podawany przy zgłoszeniu (5)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'GOMMA', displayIt: 'gomma', translationPl: 'opona', cluePl: 'Przebita na autostradzie wymaga wymiany (5)', row: 0, col: 3, dir: 'down' },
      { id: 'w3', word: 'FERMO', displayIt: 'fermo', translationPl: 'zatrzymany / stojący', cluePl: 'Pojazd unieruchomiony na poboczu (5)', row: 3, col: 0, dir: 'across' },
      { id: 'w4', word: 'AUTO', displayIt: 'auto', translationPl: 'samochód', cluePl: 'Czterokołowy pojazd czekający na lawetę (4)', row: 4, col: 3, dir: 'across' },
      { id: 'w5', word: 'FRENO', displayIt: 'freno', translationPl: 'hamulec', cluePl: 'Pedał służący do zatrzymania pojazdu (5)', row: 3, col: 0, dir: 'down' },
      { id: 'w6', word: 'NOTTE', displayIt: 'notte', translationPl: 'noc', cluePl: 'Awaria w ciemności — pomoc całodobowa (5)', row: 6, col: 0, dir: 'across' },
    ],
  },
  {
    id: 'cw-28',
    moduleId: 'mod-12',
    number: 28,
    titlePl: 'Bar Al Banco',
    themePl: 'Włoska kawa przy samej ladzie',
    difficulty: 'Średni',
    rows: 7,
    cols: 7,
    xpReward: 30,
    companion: 'marco',
    words: [
      { id: 'w1', word: 'BANCO', displayIt: 'banco', translationPl: 'lada / bar', cluePl: 'Pijesz przy nim szybkie espresso „al ___” (5)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'AMARO', displayIt: 'amaro', translationPl: 'gorzki likier', cluePl: 'Ziołowy trunek podawany po kolacji (5)', row: 0, col: 1, dir: 'down' },
      { id: 'w3', word: 'NERO', displayIt: 'nero', translationPl: 'czarna (kawa)', cluePl: 'Espresso bez kropli mleka (4)', row: 0, col: 2, dir: 'down' },
      { id: 'w4', word: 'BARISTA', displayIt: 'barista', translationPl: 'barista / barman', cluePl: 'Mistrz ekspresu do kawy za ladą (7)', row: 2, col: 0, dir: 'across' },
      { id: 'w5', word: 'TAZZA', displayIt: 'tazza', translationPl: 'filiżanka / kubek', cluePl: 'Porcelanowe naczynie na cappuccino (5)', row: 2, col: 5, dir: 'down' },
      { id: 'w6', word: 'CREMA', displayIt: 'crema', translationPl: 'pianka / krem', cluePl: 'Złota pianka na wierzchu dobrego espresso (5)', row: 6, col: 1, dir: 'across' },
    ],
  },
  {
    id: 'cw-29',
    moduleId: 'mod-12',
    number: 29,
    titlePl: 'Wykrzykniki i Slang',
    themePl: 'Żywy język codziennych rozmów',
    difficulty: 'Trudny',
    rows: 8,
    cols: 6,
    xpReward: 35,
    companion: 'dalia',
    words: [
      { id: 'w1', word: 'MAGARI', displayIt: 'magari', translationPl: 'oby! / chciałbym!', cluePl: 'Potoczny okrzyk wielkiego życzenia (6)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'ALLORA', displayIt: 'allora', translationPl: 'no więc / zatem', cluePl: 'Najczęstsze włoskie słowo na start zdania (6)', row: 0, col: 1, dir: 'down' },
      { id: 'w3', word: 'ALTO', displayIt: 'alto', translationPl: 'wysoko / głośno', cluePl: 'Wysoki ton albo wysoki poziom (4)', row: 2, col: 0, dir: 'across' },
      { id: 'w4', word: 'FORZA', displayIt: 'forza', translationPl: 'dawaj! / naprzód!', cluePl: 'Okrzyk zagrzewający do działania (5)', row: 3, col: 0, dir: 'across' },
      { id: 'w5', word: 'ANIMO', displayIt: 'animo', translationPl: 'odwagi! / duch', cluePl: 'Słowo dodające otuchy w rozmowie (5)', row: 3, col: 4, dir: 'down' },
      { id: 'w6', word: 'SPERO', displayIt: 'spero', translationPl: 'mam nadzieję', cluePl: 'Mówisz w potocznym zwrocie „___ di sì!” (5)', row: 7, col: 0, dir: 'across' },
    ],
  },
  {
    id: 'cw-30',
    moduleId: 'mod-12',
    number: 30,
    titlePl: 'Kultura i Festyny',
    themePl: 'Kino, muzyka i lokalna sagra',
    difficulty: 'Trudny',
    rows: 6,
    cols: 8,
    xpReward: 40,
    companion: 'panda',
    words: [
      { id: 'w1', word: 'CINEMA', displayIt: 'cinema', translationPl: 'kino', cluePl: 'Świat włoskich filmów Felliniego i Benigniego (6)', row: 0, col: 0, dir: 'across' },
      { id: 'w2', word: 'CANTO', displayIt: 'canto', translationPl: 'śpiew', cluePl: 'Melodia płynąca ze sceny festiwalu (5)', row: 0, col: 0, dir: 'down' },
      { id: 'w3', word: 'MUSICA', displayIt: 'musica', translationPl: 'muzyka', cluePl: 'Festiwal w Sanremo świętuje włoską ___ (6)', row: 0, col: 4, dir: 'down' },
      { id: 'w4', word: 'TUTTI', displayIt: 'tutti', translationPl: 'wszyscy', cluePl: 'Całe miasteczko na głównym placu (5)', row: 3, col: 0, dir: 'across' },
      { id: 'w5', word: 'SAGRA', displayIt: 'sagra', translationPl: 'festyn regionalny', cluePl: 'Tradycyjne święto lokalnej kuchni i wina (5)', row: 5, col: 3, dir: 'across' },
      { id: 'w6', word: 'FESTA', displayIt: 'festa', translationPl: 'święto / zabawa', cluePl: 'Radosny dzień muzyki i tańca na placu (5)', row: 1, col: 7, dir: 'down' },
    ],
  },
];

export function coordKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function buildCrosswordBoard(level: CrosswordLevel): BuiltCrosswordBoard {
  const cells: Array<Array<CrosswordCellMeta | null>> = Array.from(
    { length: level.rows },
    () => Array.from({ length: level.cols }, () => null)
  );

  for (const w of level.words) {
    const dr = w.dir === 'down' ? 1 : 0;
    const dc = w.dir === 'across' ? 1 : 0;
    for (let i = 0; i < w.word.length; i += 1) {
      const r = w.row + dr * i;
      const c = w.col + dc * i;
      if (r < 0 || r >= level.rows || c < 0 || c >= level.cols) {
        throw new Error(`Out of bounds in ${level.id} for word ${w.word}`);
      }
      const existing = cells[r][c];
      if (existing) {
        if (existing.expectedLetter !== w.word[i]) {
          throw new Error(
            `Letter conflict in ${level.id} at (${r},${c}): ${existing.expectedLetter} vs ${w.word[i]}`
          );
        }
        existing.wordIds.push(w.id);
      } else {
        cells[r][c] = {
          row: r,
          col: c,
          expectedLetter: w.word[i],
          wordIds: [w.id],
          clueNumber: null,
        };
      }
    }
  }

  // Assign standard top-to-bottom left-to-right crossword clue numbers
  const startsByCoord = new Map<string, CrosswordWordDef[]>();
  for (const w of level.words) {
    const key = coordKey(w.row, w.col);
    const list = startsByCoord.get(key) ?? [];
    list.push(w);
    startsByCoord.set(key, list);
  }

  let nextNum = 1;
  const wordNumbers = new Map<string, number>();
  for (let r = 0; r < level.rows; r += 1) {
    for (let c = 0; c < level.cols; c += 1) {
      const key = coordKey(r, c);
      const starts = startsByCoord.get(key);
      if (starts && starts.length > 0 && cells[r][c]) {
        cells[r][c]!.clueNumber = nextNum;
        for (const w of starts) {
          wordNumbers.set(w.id, nextNum);
        }
        nextNum += 1;
      }
    }
  }

  const numberedWords = level.words.map((w) => ({
    ...w,
    clueNumber: wordNumbers.get(w.id) ?? 0,
  }));

  return { level, cells, numberedWords };
}

export interface CrosswordEvaluation {
  isCompleteAndCorrect: boolean;
  filledCount: number;
  totalCells: number;
  wrongCoords: string[];
  solvedWordIds: string[];
}

export function evaluateCrosswordAnswers(
  board: BuiltCrosswordBoard,
  inputs: Record<string, string>
): CrosswordEvaluation {
  let totalCells = 0;
  let filledCount = 0;
  const wrongCoords: string[] = [];

  for (let r = 0; r < board.level.rows; r += 1) {
    for (let c = 0; c < board.level.cols; c += 1) {
      const cell = board.cells[r][c];
      if (!cell) continue;
      totalCells += 1;
      const key = coordKey(r, c);
      const entered = (inputs[key] ?? '').trim().toUpperCase();
      if (entered.length > 0) {
        filledCount += 1;
      }
      if (entered !== cell.expectedLetter) {
        wrongCoords.push(key);
      }
    }
  }

  const solvedWordIds: string[] = [];
  for (const w of board.level.words) {
    const dr = w.dir === 'down' ? 1 : 0;
    const dc = w.dir === 'across' ? 1 : 0;
    let allRight = true;
    for (let i = 0; i < w.word.length; i += 1) {
      const key = coordKey(w.row + dr * i, w.col + dc * i);
      if ((inputs[key] ?? '').trim().toUpperCase() !== w.word[i]) {
        allRight = false;
        break;
      }
    }
    if (allRight) {
      solvedWordIds.push(w.id);
    }
  }

  return {
    isCompleteAndCorrect: wrongCoords.length === 0 && totalCells > 0,
    filledCount,
    totalCells,
    wrongCoords,
    solvedWordIds,
  };
}
