import { CourseModule } from '../types/course';
import { GrammarRuleCard } from './italianCourse';
import { ENGLISH_MODULES_1_TO_4 } from './englishModules1To4';
import { ENGLISH_MODULES_5_TO_8 } from './englishModules5To8';
import { ENGLISH_MODULES_9_TO_12 } from './englishModules9To12';
import type { IceBridgeLevel, IceBridgeQuestion } from '../utils/iceBridgeLogic';
import type { CharacterId } from '../utils/characterLogic';

export const ENGLISH_COURSE: CourseModule[] = [
  ...ENGLISH_MODULES_1_TO_4,
  ...ENGLISH_MODULES_5_TO_8,
  ...ENGLISH_MODULES_9_TO_12,
];

export const ENGLISH_GRAMMAR_GUIDE: GrammarRuleCard[] = [
  {
    id: 'en-to-be',
    moduleRef: 'Moduł 1 · Intro',
    title: 'Czasownik to be (być)',
    summary:
      'Odmienia się na trzy formy: am (I), is (he/she/it) oraz are (you/we/they). W pytaniach przestawiamy czasownik przed podmiot.',
    examples: [
      { it: 'I am from Poland.', pl: 'Jestem z Polski.' },
      { it: 'She is my best friend.', pl: 'Ona jest moją najlepszą przyjaciółką.' },
      { it: 'Where are you from?', pl: 'Skąd jesteś?' },
    ],
  },
  {
    id: 'en-articles',
    moduleRef: 'Moduł 1 · Intro',
    title: 'Rodzajniki a, an i the',
    summary:
      'Używamy „a” przed wymową spółgłoskową, „an” przed samogłoskową (również przy niemym h, np. an hour), a „the” przy konkretnej rzeczy.',
    examples: [
      { it: 'a cup of hot tea', pl: 'filiżanka gorącej herbaty' },
      { it: 'an honest friend / an hour', pl: 'szczery przyjaciel / godzina' },
      { it: 'Can I have the bill, please?', pl: 'Czy mogę prosić o ten rachunek?' },
    ],
  },
  {
    id: 'en-present-simple',
    moduleRef: 'Moduł 2 · Intro',
    title: 'Present Simple (nawyki i fakty)',
    summary:
      'Opisuje rutyny i czynności powtarzalne. W 3. osobie l. poj. (he/she/it) dodajemy -s. Pytania i przeczenia tworzymy z do / does.',
    examples: [
      { it: 'She always drinks tea in the morning.', pl: 'Ona zawsze pije herbatę rano.' },
      { it: 'Does he work in a bank?', pl: 'Czy on pracuje w banku?' },
      { it: 'We do not have any eggs today.', pl: 'Nie mamy dzisiaj żadnych jajek.' },
    ],
  },
  {
    id: 'en-some-any-continuous',
    moduleRef: 'Moduł 2 · Intro',
    title: 'Some / Any oraz Present Continuous',
    summary:
      '„Some” pojawia się w twierdzeniach i uprzejmych prośbach, a „any” w pytaniach i przeczeniach. Czynność trwającą teraz wyrażamy: am/is/are + -ing.',
    examples: [
      { it: 'I need some fresh bread.', pl: 'Potrzebuję trochę świeżego chleba.' },
      { it: 'Do you have any fresh tomatoes?', pl: 'Czy macie jakieś świeże pomidory?' },
      { it: 'I am wearing a blue jacket.', pl: 'Mam dziś na sobie niebieską kurtkę.' },
    ],
  },
  {
    id: 'en-prepositions-time',
    moduleRef: 'Moduł 3 · A1',
    title: 'Przyimki czasu: at, on, in',
    summary:
      '„at” stawiamy przy godzinach (at ten), „on” przy dniach tygodnia i datach (on Monday), a „in” przy miesiącach, porach roku i latach (in winter).',
    examples: [
      { it: 'Our meeting starts at ten o’clock.', pl: 'Spotkanie zaczyna się o dziesiątej.' },
      { it: 'We meet on Friday evening.', pl: 'Spotykamy się w piątek wieczorem.' },
      { it: 'My birthday is in August.', pl: 'Moje urodziny są w sierpniu.' },
    ],
  },
  {
    id: 'en-much-many',
    moduleRef: 'Moduł 3 · A1',
    title: 'How much vs How many',
    summary:
      '„How many” stosujemy przy rzeczownikach policzalnych w liczbie mnogiej, a „How much” przy niepoliczalnych oraz przy pytaniu o cenę.',
    examples: [
      { it: 'How much does this cost?', pl: 'Ile to kosztuje?' },
      { it: 'How many apples do we need?', pl: 'Ile jabłek potrzebujemy?' },
      { it: 'It is sunny and warm today.', pl: 'Dzisiaj jest słonecznie i ciepło.' },
    ],
  },
  {
    id: 'en-have-to-can',
    moduleRef: 'Moduł 4 · A1',
    title: 'Can, have to oraz arrive in / at',
    summary:
      '„Can” wyraża umiejętność lub prośbę, „have to” obowiązek. Przybycie do miasta lub kraju to „arrive in”, a do budynku lub stacji „arrive at”.',
    examples: [
      { it: 'I have to clean my room today.', pl: 'Muszę dziś posprzątać pokój.' },
      { it: 'Can you open the window, please?', pl: 'Czy możesz otworzyć okno?' },
      { it: 'We arrive in London at noon.', pl: 'Przyjeżdżamy do Londynu w południe.' },
    ],
  },
  {
    id: 'en-future-should',
    moduleRef: 'Moduł 5 · A1',
    title: 'Going to, will oraz should',
    summary:
      'Wcześniejsze plany wyrażamy przez „be going to”, obietnice i decyzje spontaniczne przez „will”, a życzliwe rady przez „should”.',
    examples: [
      { it: 'I am going to visit London next summer.', pl: 'Zamierzam odwiedzić Londyn latem.' },
      { it: 'I promise I will call you soon.', pl: 'Obiecuję, że zadzwonię wkrótce.' },
      { it: 'You should see a doctor today.', pl: 'Powinieneś dziś iść do lekarza.' },
    ],
  },
  {
    id: 'en-past-simple',
    moduleRef: 'Moduł 6 · A2',
    title: 'Past Simple, used to i porównania',
    summary:
      'Regularne czasowniki kończą się na -ed, nieregularne mają własne formy (went, bought, took). W pytaniach z „Did” wracamy do formy podstawowej.',
    examples: [
      { it: 'Did you finish your work early?', pl: 'Czy skończyłeś wcześnie pracę?' },
      { it: 'We went to the market and bought fruit.', pl: 'Poszliśmy na targ i kupiliśmy owoce.' },
      { it: 'London is bigger than Warsaw.', pl: 'Londyn jest większy niż Warszawa.' },
    ],
  },
  {
    id: 'en-place-prepositions',
    moduleRef: 'Moduł 7 · A2',
    title: 'Przyimki położenia i stan (is broken)',
    summary:
      'Opisując mieszkanie i okolicę używamy between (między dwoma), opposite (naprzeciwko, bez „of”), behind (za) oraz imiesłowu (is broken, are included).',
    examples: [
      { it: 'Are bills included in the rent?', pl: 'Czy rachunki są wliczone w czynsz?' },
      { it: 'The heating is broken.', pl: 'Ogrzewanie jest zepsute.' },
      { it: 'The bakery is opposite our flat.', pl: 'Piekarnia jest naprzeciwko mieszkania.' },
    ],
  },
  {
    id: 'en-modals-safety',
    moduleRef: 'Moduł 8 · B1',
    title: 'Must / mustn’t oraz przyimki z -ing',
    summary:
      '„Mustn’t” oznacza stanowczy zakaz. Po przyimkach takich jak „instead of” lub „after” czasownik zawsze przyjmuje końcówkę -ing.',
    examples: [
      { it: 'You mustn’t block the emergency exit.', pl: 'Nie wolno blokować wyjścia ewakuacyjnego.' },
      { it: 'The police are helping us right now.', pl: 'Policja właśnie nam pomaga.' },
      { it: 'She saves money instead of spending it.', pl: 'Ona oszczędza pieniądze zamiast je wydawać.' },
    ],
  },
  {
    id: 'en-present-perfect',
    moduleRef: 'Moduł 9–10 · B1',
    title: 'Present Perfect (ever, never, for, since, yet)',
    summary:
      'Łączy przeszłość z teraźniejszością: have/has + III forma. „For” podaje długość okresu (for three years), „since” moment startu (since 2021).',
    examples: [
      { it: 'Have you ever been to Scotland?', pl: 'Czy kiedykolwiek byłeś w Szkocji?' },
      { it: 'We have lived here since 2021.', pl: 'Mieszkamy tu od 2021 roku.' },
      { it: 'I am looking forward to hearing from you.', pl: 'Czekam na wiadomość od Ciebie.' },
    ],
  },
  {
    id: 'en-conditionals-passive',
    moduleRef: 'Moduł 11 · B2',
    title: 'Tryby warunkowe, strona bierna i mowa zależna',
    summary:
      'I tryb: If + Present Simple, will… II tryb: If + Past Simple, would… „Although” wymaga pełnego zdania, a „despite” rzeczownika lub formy -ing.',
    examples: [
      { it: 'If it rains, we will stay at home.', pl: 'Jeśli będzie padać, zostaniemy w domu.' },
      { it: 'If I had more time, I would travel.', pl: 'Gdybym miał więcej czasu, podróżowałbym.' },
      { it: 'This bridge was built a hundred years ago.', pl: 'Ten most zbudowano sto lat temu.' },
    ],
  },
  {
    id: 'en-phrasals-idioms',
    moduleRef: 'Moduł 12 · B2',
    title: 'Phrasal verbs, idiomy i humor brytyjski',
    summary:
      'Codzienny angielski opiera się na czasownikach frazowych (give up, carry on, run out of) oraz idiomów, które nadają wypowiedzi naturalne brzmienie.',
    examples: [
      { it: 'Never give up!', pl: 'Nigdy się nie poddawaj!' },
      { it: 'The English test was a piece of cake!', pl: 'Test był bułką z masłem!' },
      { it: 'Cheers! That idea sounds brilliant.', pl: 'Dzięki! Ten pomysł brzmi świetnie.' },
    ],
  },
];

function buildEnglishLevel(
  mod: CourseModule,
  index: number,
  titlePl: string,
  companion: CharacterId
): IceBridgeLevel {
  const pool = mod.vocabList;
  const planksCount = Math.min(6, pool.length);
  const questions: IceBridgeQuestion[] = pool.slice(0, planksCount).map((entry, qIdx) => {
    const direction: 'it-to-pl' | 'pl-to-it' = qIdx % 2 === 0 ? 'it-to-pl' : 'pl-to-it';
    const others = pool.filter((_, i) => i !== qIdx);
    const distractors = [
      others[(qIdx + 1) % others.length],
      others[(qIdx + 2) % others.length],
      others[(qIdx + 3) % others.length],
    ].filter(Boolean);
    const rawOptions = [entry, ...distractors].map((item) =>
      direction === 'it-to-pl' ? item.pl : item.it
    );
    const shift = (index + qIdx) % rawOptions.length;
    const rotated = rawOptions.map((_, i) => rawOptions[(i + shift) % rawOptions.length]);
    const target = direction === 'it-to-pl' ? entry.pl : entry.it;
    return {
      id: `en-bridge-${index + 1}-q-${qIdx + 1}`,
      direction,
      promptText: target === entry.pl ? entry.it : entry.pl,
      italianPhrase: entry.it,
      polishPhrase: entry.pl,
      phoneticHint: entry.note,
      options: rotated,
      correctIndex: rotated.indexOf(target),
    };
  });

  return {
    id: `en-bridge-${index + 1}`,
    number: index + 1,
    moduleId: mod.id,
    titlePl,
    themePl: mod.title,
    companion,
    xpReward: 18 + index * 2,
    planksCount,
    questions,
  };
}

const EN_LEVEL_TITLES = [
  'Kładka Powitań i Kawiarni',
  'Lodowy Most Miasta',
  'Przeprawa Czasu i Pogody',
  'Most Kuchni i Lotniska',
  'Ścieżka Zdrowia i Planów',
  'Lodowiec Wspomnień A2',
  'Przeprawa Wynajmu i Domu',
  'Most Banku i Bezpieczeństwa',
  'Kładka Kariery i Mediów',
  'Szczyt Emocji i Doświadczeń',
  'Lodowy Most Debaty B2',
  'Srebrna Przeprawa Idiomów',
];

const EN_LEVEL_COMPANIONS: CharacterId[] = [
  'bram',
  'orso',
  'chiara',
  'marco',
  'sofia',
  'bram',
  'valeria',
  'panda',
  'dalia',
  'orso',
  'sofia',
  'bram',
];

export const ENGLISH_ICE_BRIDGE_LEVELS: IceBridgeLevel[] = ENGLISH_COURSE.map((mod, idx) =>
  buildEnglishLevel(
    mod,
    idx,
    EN_LEVEL_TITLES[idx] ?? mod.title,
    EN_LEVEL_COMPANIONS[idx] ?? 'bram'
  )
);
