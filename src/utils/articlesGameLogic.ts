import { CharacterId } from './characterLogic';

export type ArticleBucket = 'il' | 'la' | 'lo' | 'l';

export interface ArticleBucketMeta {
  id: ArticleBucket;
  label: string;
  genderHint: string;
  ruleSummaryPl: string;
  example: string;
}

export const ARTICLE_BUCKETS: ArticleBucketMeta[] = [
  {
    id: 'il',
    label: 'il',
    genderHint: 'męski · spółgłoska',
    ruleSummaryPl: 'Przed zwykłą spółgłoską w rodzaju męskim (np. il caffè, il treno).',
    example: 'il caffè',
  },
  {
    id: 'la',
    label: 'la',
    genderHint: 'żeński · spółgłoska',
    ruleSummaryPl: 'Przed każdą spółgłoską w rodzaju żeńskim (np. la pizza, la stazione).',
    example: 'la pizza',
  },
  {
    id: 'lo',
    label: 'lo',
    genderHint: 'męski · s+spółgł., z, gn, ps',
    ruleSummaryPl: 'Męski przed s+spółgłoską, z, gn, ps, x, y (np. lo zaino, lo studente).',
    example: 'lo zaino',
  },
  {
    id: 'l',
    label: 'l’',
    genderHint: 'męski / żeński · samogłoska',
    ruleSummaryPl: 'Przed każdą samogłoską (a, e, i, o, u) w obu rodzajach (np. l’acqua, l’espresso).',
    example: 'l’acqua',
  },
];

export interface ArticleNounItem {
  id: string;
  noun: string;
  gender: 'm' | 'f';
  article: ArticleBucket;
  pl: string;
  phonetic: string;
  rulePl: string;
}

export interface ArticlesLevel {
  id: string;
  number: number;
  moduleId: string;
  titlePl: string;
  themePl: string;
  companion: CharacterId;
  xpReward: number;
  items: ArticleNounItem[];
}

export function formatArticleWithNoun(article: ArticleBucket, noun: string): string {
  return article === 'l' ? `l’${noun}` : `${article} ${noun}`;
}

export function expectedItalianSingularArticle(noun: string, gender: 'm' | 'f'): ArticleBucket {
  const lower = noun.trim().toLowerCase();
  if (/^[aeiouàèéìòù]/.test(lower)) {
    return 'l';
  }
  if (gender === 'f') {
    return 'la';
  }
  if (/^(s[bcdfghjklmnpqrstvwxyz]|z|gn|ps|pn|x|y)/.test(lower)) {
    return 'lo';
  }
  return 'il';
}

export function calculateArticlesXp(
  level: ArticlesLevel,
  firstTryCorrectCount: number,
  alreadyCompleted: boolean
): number {
  const total = Math.max(1, level.items.length);
  const ratio = firstTryCorrectCount / total;
  if (alreadyCompleted) {
    return Math.max(5, Math.round(level.xpReward * 0.45));
  }
  const accuracyBonus = ratio === 1 ? 4 : ratio >= 0.75 ? 2 : 0;
  return Math.max(8, Math.round(level.xpReward * Math.max(0.6, ratio)) + accuracyBonus);
}

export const ARTICLES_LEVELS: ArticlesLevel[] = [
  // MODUŁ 1 (CEFR Intro)
  {
    id: 'art-1',
    number: 1,
    moduleId: 'mod-1',
    titlePl: 'Rano w kawiarni',
    themePl: 'Napoje, śniadanie i bar',
    companion: 'panda',
    xpReward: 16,
    items: [
      { id: 'a1-1', noun: 'caffè', gender: 'm', article: 'il', pl: 'kawa', phonetic: 'kaf-FE', rulePl: '„caffè” (r. męski) zaczyna się od zwykłej spółgłoski c → il caffè.' },
      { id: 'a1-2', noun: 'acqua', gender: 'f', article: 'l', pl: 'woda', phonetic: 'AK-kła', rulePl: '„acqua” zaczyna się od samogłoski a → przed samogłoską zawsze dajemy l’.' },
      { id: 'a1-3', noun: 'zucchero', gender: 'm', article: 'lo', pl: 'cukier', phonetic: 'CUK-ke-ro', rulePl: '„zucchero” (r. męski) zaczyna się od z → lo zucchero.' },
      { id: 'a1-4', noun: 'tazza', gender: 'f', article: 'la', pl: 'filiżanka', phonetic: 'TAC-ca', rulePl: '„tazza” to rzeczownik żeński na spółgłoskę t → la tazza.' },
      { id: 'a1-5', noun: 'espresso', gender: 'm', article: 'l', pl: 'espresso', phonetic: 'es-PRES-so', rulePl: '„espresso” zaczyna się od samogłoski e → l’espresso.' },
      { id: 'a1-6', noun: 'cornetto', gender: 'm', article: 'il', pl: 'rogalik', phonetic: 'kor-NET-to', rulePl: '„cornetto” (r. męski) zaczyna się od c → il cornetto.' },
      { id: 'a1-7', noun: 'spremuta', gender: 'f', article: 'la', pl: 'świeży sok', phonetic: 'spre-MU-ta', rulePl: 'Uwaga! „spremuta” zaczyna się od s+p, ale jest rodzaju żeńskiego → la spremuta!' },
      { id: 'a1-8', noun: 'scontrino', gender: 'm', article: 'lo', pl: 'paragon', phonetic: 'skon-TRI-no', rulePl: '„scontrino” (r. męski) zaczyna się od s+spółgłoska (sc) → lo scontrino.' },
    ],
  },
  {
    id: 'art-2',
    number: 2,
    moduleId: 'mod-1',
    titlePl: 'Rodzina i bliscy',
    themePl: 'Krewni, przyjaciele i osoby',
    companion: 'valeria',
    xpReward: 16,
    items: [
      { id: 'a2-1', noun: 'madre', gender: 'f', article: 'la', pl: 'matka', phonetic: 'MA-dre', rulePl: '„madre” (r. żeński) zaczyna się od m → la madre.' },
      { id: 'a2-2', noun: 'padre', gender: 'm', article: 'il', pl: 'ojciec', phonetic: 'PA-dre', rulePl: '„padre” (r. męski) zaczyna się od p → il padre.' },
      { id: 'a2-3', noun: 'zio', gender: 'm', article: 'lo', pl: 'wujek', phonetic: 'CI-o', rulePl: '„zio” (r. męski) zaczyna się od z → lo zio.' },
      { id: 'a2-4', noun: 'amica', gender: 'f', article: 'l', pl: 'przyjaciółka', phonetic: 'a-MI-ka', rulePl: '„amica” zaczyna się od samogłoski a → l’amica.' },
      { id: 'a2-5', noun: 'fratello', gender: 'm', article: 'il', pl: 'brat', phonetic: 'fra-TEL-lo', rulePl: '„fratello” (r. męski) zaczyna się od f → il fratello.' },
      { id: 'a2-6', noun: 'zia', gender: 'f', article: 'la', pl: 'ciocia', phonetic: 'CI-a', rulePl: '„zia” zaczyna się od z, ale jest rodzaju żeńskiego → la zia (nie lo!).' },
      { id: 'a2-7', noun: 'amico', gender: 'm', article: 'l', pl: 'przyjaciel', phonetic: 'a-MI-ko', rulePl: '„amico” zaczyna się od samogłoski a → l’amico.' },
      { id: 'a2-8', noun: 'studente', gender: 'm', article: 'lo', pl: 'student / uczeń', phonetic: 'stu-DEN-te', rulePl: '„studente” (r. męski) zaczyna się od st (s+spółgłoska) → lo studente.' },
    ],
  },
  // MODUŁ 2 (CEFR Intro)
  {
    id: 'art-3',
    number: 3,
    moduleId: 'mod-2',
    titlePl: 'Miejsca w mieście',
    themePl: 'Okolica, ulice i zabytki',
    companion: 'marco',
    xpReward: 16,
    items: [
      { id: 'a3-1', noun: 'piazza', gender: 'f', article: 'la', pl: 'plac', phonetic: 'PJAC-ca', rulePl: '„piazza” (r. żeński) zaczyna się od p → la piazza.' },
      { id: 'a3-2', noun: 'museo', gender: 'm', article: 'il', pl: 'muzeum', phonetic: 'mu-ZE-o', rulePl: '„museo” (r. męski) zaczyna się od m → il museo.' },
      { id: 'a3-3', noun: 'stadio', gender: 'm', article: 'lo', pl: 'stadion', phonetic: 'STA-djo', rulePl: '„stadio” (r. męski) zaczyna się od st (s+spółgłoska) → lo stadio.' },
      { id: 'a3-4', noun: 'ospedale', gender: 'm', article: 'l', pl: 'szpital', phonetic: 'os-pe-DA-le', rulePl: '„ospedale” zaczyna się od samogłoski o → l’ospedale.' },
      { id: 'a3-5', noun: 'stazione', gender: 'f', article: 'la', pl: 'dworzec / stacja', phonetic: 'sta-CJO-ne', rulePl: '„stazione” jest rodzaju żeńskiego (końcówka -zione), więc ma „la” mimo s+t!' },
      { id: 'a3-6', noun: 'ponte', gender: 'm', article: 'il', pl: 'most', phonetic: 'PON-te', rulePl: '„ponte” (r. męski) zaczyna się od p → il ponte.' },
      { id: 'a3-7', noun: 'università', gender: 'f', article: 'l', pl: 'uniwersytet', phonetic: 'u-ni-wer-si-TA', rulePl: '„università” zaczyna się od samogłoski u → l’università.' },
      { id: 'a3-8', noun: 'strada', gender: 'f', article: 'la', pl: 'ulica / droga', phonetic: 'STRA-da', rulePl: '„strada” to rodzaj żeński — przed spółgłoską zawsze „la strada”.' },
    ],
  },
  {
    id: 'art-4',
    number: 4,
    moduleId: 'mod-2',
    titlePl: 'Targ i butik',
    themePl: 'Zakupy spożywcze i ubrania',
    companion: 'nonna',
    xpReward: 16,
    items: [
      { id: 'a4-1', noun: 'mela', gender: 'f', article: 'la', pl: 'jabłko', phonetic: 'ME-la', rulePl: '„mela” (r. żeński) zaczyna się od m → la mela.' },
      { id: 'a4-2', noun: 'pane', gender: 'm', article: 'il', pl: 'chleb', phonetic: 'PA-ne', rulePl: '„pane” (r. męski) zaczyna się od p → il pane.' },
      { id: 'a4-3', noun: 'arancia', gender: 'f', article: 'l', pl: 'pomarańcza', phonetic: 'a-RAN-cza', rulePl: '„arancia” zaczyna się od samogłoski a → l’arancia.' },
      { id: 'a4-4', noun: 'sconto', gender: 'm', article: 'lo', pl: 'rabat / zniżka', phonetic: 'SKON-to', rulePl: '„sconto” (r. męski) zaczyna się od sc → lo sconto.' },
      { id: 'a4-5', noun: 'pomodoro', gender: 'm', article: 'il', pl: 'pomidor', phonetic: 'po-mo-DO-ro', rulePl: '„pomodoro” (r. męski) zaczyna się od p → il pomodoro.' },
      { id: 'a4-6', noun: 'borsa', gender: 'f', article: 'la', pl: 'torebka / torba', phonetic: 'BOR-sa', rulePl: '„borsa” (r. żeński) zaczyna się od b → la borsa.' },
      { id: 'a4-7', noun: 'euro', gender: 'm', article: 'l', pl: 'euro', phonetic: 'EU-ro', rulePl: '„euro” zaczyna się od samogłoski e → l’euro.' },
      { id: 'a4-8', noun: 'zaino', gender: 'm', article: 'lo', pl: 'plecak', phonetic: 'DZA-j-no', rulePl: '„zaino” (r. męski) zaczyna się od z → lo zaino.' },
    ],
  },
  // MODUŁ 3 (CEFR A1 - Liczby, dni, miesiące, pory roku, kolory)
  {
    id: 'art-5',
    number: 5,
    moduleId: 'mod-3',
    titlePl: 'Dni i pory roku',
    themePl: 'Kalendarz, zegar i czas',
    companion: 'luca',
    xpReward: 18,
    items: [
      { id: 'a5-1', noun: 'lunedì', gender: 'm', article: 'il', pl: 'poniedziałek', phonetic: 'lu-ne-DI', rulePl: 'Dni tygodnia od poniedziałku do soboty są męskie → il lunedì.' },
      { id: 'a5-2', noun: 'domenica', gender: 'f', article: 'la', pl: 'niedziela', phonetic: 'do-ME-ni-ka', rulePl: 'Uwaga: niedziela jako jedyny dzień tygodnia jest rodzaju żeńskiego → la domenica!' },
      { id: 'a5-3', noun: 'estate', gender: 'f', article: 'l', pl: 'lato', phonetic: 'es-TA-te', rulePl: '„estate” zaczyna się od samogłoski e → l’estate.' },
      { id: 'a5-4', noun: 'inverno', gender: 'm', article: 'l', pl: 'zima', phonetic: 'in-WER-no', rulePl: '„inverno” zaczyna się od samogłoski i → l’inverno.' },
      { id: 'a5-5', noun: 'primavera', gender: 'f', article: 'la', pl: 'wiosna', phonetic: 'pri-ma-WE-ra', rulePl: '„primavera” (r. żeński) zaczyna się od p → la primavera.' },
      { id: 'a5-6', noun: 'autunno', gender: 'm', article: 'l', pl: 'jesień', phonetic: 'au-TUN-no', rulePl: '„autunno” zaczyna się od samogłoski a → l’autunno.' },
      { id: 'a5-7', noun: 'zero', gender: 'm', article: 'lo', pl: 'zero', phonetic: 'DZE-ro', rulePl: '„zero” (r. męski) zaczyna się od z → lo zero.' },
      { id: 'a5-8', noun: 'ora', gender: 'f', article: 'l', pl: 'godzina', phonetic: 'O-ra', rulePl: '„ora” zaczyna się od samogłoski o → l’ora.' },
    ],
  },
  {
    id: 'art-6',
    number: 6,
    moduleId: 'mod-3',
    titlePl: 'Kolory i liczby',
    themePl: 'Paleta barw i kalendarz',
    companion: 'chiara',
    xpReward: 18,
    items: [
      { id: 'a6-1', noun: 'colore', gender: 'm', article: 'il', pl: 'kolor', phonetic: 'ko-LO-re', rulePl: '„colore” (r. męski) zaczyna się od c → il colore.' },
      { id: 'a6-2', noun: 'arancione', gender: 'm', article: 'l', pl: 'kolor pomarańczowy', phonetic: 'a-ran-CZO-ne', rulePl: '„arancione” zaczyna się od samogłoski a → l’arancione.' },
      { id: 'a6-3', noun: 'settimana', gender: 'f', article: 'la', pl: 'tydzień', phonetic: 'set-ti-MA-na', rulePl: '„settimana” (r. żeński) zaczyna się od s+e (samogłoska po s!) → la settimana.' },
      { id: 'a6-4', noun: 'mese', gender: 'm', article: 'il', pl: 'miesiąc', phonetic: 'ME-ze', rulePl: '„mese” (r. męski) zaczyna się od m → il mese.' },
      { id: 'a6-5', noun: 'anno', gender: 'm', article: 'l', pl: 'rok', phonetic: 'AN-no', rulePl: '„anno” zaczyna się od samogłoski a → l’anno.' },
      { id: 'a6-6', noun: 'sabato', gender: 'm', article: 'il', pl: 'sobota', phonetic: 'SA-ba-to', rulePl: '„sabato” (r. męski, s+samogłoska) → il sabato.' },
      { id: 'a6-7', noun: 'stagione', gender: 'f', article: 'la', pl: 'pora roku', phonetic: 'sta-DŻO-ne', rulePl: '„stagione” jest rodzaju żeńskiego → la stagione.' },
      { id: 'a6-8', noun: 'orologio', gender: 'm', article: 'l', pl: 'zegarek', phonetic: 'o-ro-LO-dżo', rulePl: '„orologio” zaczyna się od samogłoski o → l’orologio.' },
    ],
  },
  // MODUŁ 4 (CEFR A1)
  {
    id: 'art-7',
    number: 7,
    moduleId: 'mod-4',
    titlePl: 'Włoska kuchnia',
    themePl: 'Restauracja, stół i potrawy',
    companion: 'orso',
    xpReward: 18,
    items: [
      { id: 'a7-1', noun: 'tavolo', gender: 'm', article: 'il', pl: 'stolik', phonetic: 'TA-wo-lo', rulePl: '„tavolo” (r. męski) zaczyna się od t → il tavolo.' },
      { id: 'a7-2', noun: 'forchetta', gender: 'f', article: 'la', pl: 'widelec', phonetic: 'for-KET-ta', rulePl: '„forchetta” (r. żeński) zaczyna się od f → la forchetta.' },
      { id: 'a7-3', noun: 'gnocco', gender: 'm', article: 'lo', pl: 'kluska gnocchi (l.poj.)', phonetic: 'NJO-kko', rulePl: '„gnocco” (r. męski) zaczyna się od gn → lo gnocco.' },
      { id: 'a7-4', noun: 'olio', gender: 'm', article: 'l', pl: 'oliwa / olej', phonetic: 'O-ljo', rulePl: '„olio” zaczyna się od samogłoski o → l’olio.' },
      { id: 'a7-5', noun: 'piatto', gender: 'm', article: 'il', pl: 'danie / talerz', phonetic: 'PJAT-to', rulePl: '„piatto” (r. męski) zaczyna się od p → il piatto.' },
      { id: 'a7-6', noun: 'zuppa', gender: 'f', article: 'la', pl: 'zupa', phonetic: 'CUP-pa', rulePl: '„zuppa” zaczyna się od z, ale jest rodzaju żeńskiego → la zuppa!' },
      { id: 'a7-7', noun: 'antipasto', gender: 'm', article: 'l', pl: 'przystawka', phonetic: 'an-ti-PAS-to', rulePl: '„antipasto” zaczyna się od samogłoski a → l’antipasto.' },
      { id: 'a7-8', noun: 'yogurt', gender: 'm', article: 'lo', pl: 'jogurt', phonetic: 'JO-gurt', rulePl: '„yogurt” (r. męski) zaczyna się od y → traktujemy jak spółgłoskę półotwartą → lo yogurt.' },
    ],
  },
  {
    id: 'art-8',
    number: 8,
    moduleId: 'mod-4',
    titlePl: 'Podróż i pogoda',
    themePl: 'Pociągi, walizki i poranek',
    companion: 'gatto',
    xpReward: 18,
    items: [
      { id: 'a8-1', noun: 'treno', gender: 'm', article: 'il', pl: 'pociąg', phonetic: 'TRE-no', rulePl: '„treno” (r. męski) zaczyna się od t → il treno.' },
      { id: 'a8-2', noun: 'valigia', gender: 'f', article: 'la', pl: 'walizka', phonetic: 'wa-LI-dża', rulePl: '„valigia” (r. żeński) zaczyna się od v → la valigia.' },
      { id: 'a8-3', noun: 'ombrello', gender: 'm', article: 'l', pl: 'parasol', phonetic: 'om-BREL-lo', rulePl: '„ombrello” zaczyna się od samogłoski o → l’ombrello.' },
      { id: 'a8-4', noun: 'specchio', gender: 'm', article: 'lo', pl: 'lustro', phonetic: 'SPEK-kjo', rulePl: '„specchio” (r. męski) zaczyna się od sp (s+spółgłoska) → lo specchio.' },
      { id: 'a8-5', noun: 'biglietto', gender: 'm', article: 'il', pl: 'bilet', phonetic: 'bi-LJET-to', rulePl: '„biglietto” (r. męski) zaczyna się od b → il biglietto.' },
      { id: 'a8-6', noun: 'pioggia', gender: 'f', article: 'la', pl: 'deszcz', phonetic: 'PJOD-dża', rulePl: '„pioggia” (r. żeński) zaczyna się od p → la pioggia.' },
      { id: 'a8-7', noun: 'autobus', gender: 'm', article: 'l', pl: 'autobus', phonetic: 'AU-to-bus', rulePl: '„autobus” zaczyna się od samogłoski a → l’autobus.' },
      { id: 'a8-8', noun: 'soggiorno', gender: 'm', article: 'il', pl: 'pobyt / salon', phonetic: 'sod-DŻOR-no', rulePl: '„soggiorno” zaczyna się od s + o (samogłoska!), więc bierzemy il soggiorno.' },
    ],
  },
  // MODUŁ 5 (CEFR A1)
  {
    id: 'art-9',
    number: 9,
    moduleId: 'mod-5',
    titlePl: 'Apteka i ciało',
    themePl: 'Zdrowie, lekarz i leki',
    companion: 'sofia',
    xpReward: 20,
    items: [
      { id: 'a9-1', noun: 'medico', gender: 'm', article: 'il', pl: 'lekarz', phonetic: 'ME-di-ko', rulePl: '„medico” (r. męski) zaczyna się od m → il medico.' },
      { id: 'a9-2', noun: 'febbre', gender: 'f', article: 'la', pl: 'gorączka', phonetic: 'FEB-bre', rulePl: '„febbre” (r. żeński) zaczyna się od f → la febbre.' },
      { id: 'a9-3', noun: 'sciroppo', gender: 'm', article: 'lo', pl: 'syrop', phonetic: 'szi-ROP-po', rulePl: '„sciroppo” (r. męski) zaczyna się od sc → lo sciroppo.' },
      { id: 'a9-4', noun: 'aspirina', gender: 'f', article: 'l', pl: 'aspiryna', phonetic: 'as-pi-RI-na', rulePl: '„aspirina” zaczyna się od samogłoski a → l’aspirina.' },
      { id: 'a9-5', noun: 'ricetta', gender: 'f', article: 'la', pl: 'recepta', phonetic: 'ri-CZET-ta', rulePl: '„ricetta” (r. żeński) zaczyna się od r → la ricetta.' },
      { id: 'a9-6', noun: 'dente', gender: 'm', article: 'il', pl: 'ząb', phonetic: 'DEN-te', rulePl: '„dente” (r. męski) zaczyna się od d → il dente.' },
      { id: 'a9-7', noun: 'occhio', gender: 'm', article: 'l', pl: 'oko', phonetic: 'OK-kjo', rulePl: '„occhio” zaczyna się od samogłoski o → l’occhio.' },
      { id: 'a9-8', noun: 'stomaco', gender: 'm', article: 'lo', pl: 'żołądek', phonetic: 'STO-ma-ko', rulePl: '„stomaco” (r. męski) zaczyna się od st → lo stomaco.' },
    ],
  },
  {
    id: 'art-10',
    number: 10,
    moduleId: 'mod-5',
    titlePl: 'Bank i godziny',
    themePl: 'Płatności i przyszłe plany',
    companion: 'dalia',
    xpReward: 20,
    items: [
      { id: 'a10-1', noun: 'bancomat', gender: 'm', article: 'il', pl: 'bankomat / karta', phonetic: 'BAN-ko-mat', rulePl: '„bancomat” (r. męski) zaczyna się od b → il bancomat.' },
      { id: 'a10-2', noun: 'banca', gender: 'f', article: 'la', pl: 'bank', phonetic: 'BAN-ka', rulePl: '„banca” (r. żeński) zaczyna się od b → la banca.' },
      { id: 'a10-3', noun: 'orario', gender: 'm', article: 'l', pl: 'rozkład / godziny otwarcia', phonetic: 'o-RA-rjo', rulePl: '„orario” zaczyna się od samogłoski o → l’orario.' },
      { id: 'a10-4', noun: 'sportello', gender: 'm', article: 'lo', pl: 'okienko / bankomat', phonetic: 'spor-TEL-lo', rulePl: '„sportello” (r. męski) zaczyna się od sp → lo sportello.' },
      { id: 'a10-5', noun: 'carta', gender: 'f', article: 'la', pl: 'karta / papier', phonetic: 'KAR-ta', rulePl: '„carta” (r. żeński) zaczyna się od c → la carta.' },
      { id: 'a10-6', noun: 'resto', gender: 'm', article: 'il', pl: 'reszta (pieniędzy)', phonetic: 'RES-to', rulePl: '„resto” (r. męski) zaczyna się od r → il resto.' },
      { id: 'a10-7', noun: 'entrata', gender: 'f', article: 'l', pl: 'wejście', phonetic: 'en-TRA-ta', rulePl: '„entrata” zaczyna się od samogłoski e → l’entrata.' },
      { id: 'a10-8', noun: 'uscita', gender: 'f', article: 'l', pl: 'wyjście', phonetic: 'u-SZI-ta', rulePl: '„uscita” zaczyna się od samogłoski u → l’uscita.' },
    ],
  },
  // MODUŁ 6 (CEFR A2)
  {
    id: 'art-11',
    number: 11,
    moduleId: 'mod-6',
    titlePl: 'Dawne wspomnienia',
    themePl: 'Przeszłość i dzieciństwo',
    companion: 'nonna',
    xpReward: 20,
    items: [
      { id: 'a11-1', noun: 'ricordo', gender: 'm', article: 'il', pl: 'wspomnienie', phonetic: 'ri-KOR-do', rulePl: '„ricordo” (r. męski) zaczyna się od r → il ricordo.' },
      { id: 'a11-2', noun: 'infanzia', gender: 'f', article: 'l', pl: 'dzieciństwo', phonetic: 'in-FAN-cja', rulePl: '„infanzia” zaczyna się od samogłoski i → l’infanzia.' },
      { id: 'a11-3', noun: 'storia', gender: 'f', article: 'la', pl: 'historia / opowieść', phonetic: 'STO-rja', rulePl: '„storia” jest rodzaju żeńskiego — mimo st zawsze la storia!' },
      { id: 'a11-4', noun: 'scherzo', gender: 'm', article: 'lo', pl: 'żart / psikus', phonetic: 'SKER-co', rulePl: '„scherzo” (r. męski) zaczyna się od sc → lo scherzo.' },
      { id: 'a11-5', noun: 'viaggio', gender: 'm', article: 'il', pl: 'podróż', phonetic: 'WJAD-dżo', rulePl: '„viaggio” (r. męski) zaczyna się od v → il viaggio.' },
      { id: 'a11-6', noun: 'foto', gender: 'f', article: 'la', pl: 'zdjęcie', phonetic: 'FO-to', rulePl: '„foto” (skrót od fotografia) jest rodzaju żeńskiego → la foto.' },
      { id: 'a11-7', noun: 'album', gender: 'm', article: 'l', pl: 'album', phonetic: 'AL-bum', rulePl: '„album” zaczyna się od samogłoski a → l’album.' },
      { id: 'a11-8', noun: 'bambino', gender: 'm', article: 'il', pl: 'dziecko / chłopiec', phonetic: 'bam-BI-no', rulePl: '„bambino” (r. męski) zaczyna się od b → il bambino.' },
    ],
  },
  {
    id: 'art-12',
    number: 12,
    moduleId: 'mod-6',
    titlePl: 'Lotnisko i podróż A2',
    themePl: 'Odprawa, lot i opinie',
    companion: 'marco',
    xpReward: 20,
    items: [
      { id: 'a12-1', noun: 'aereo', gender: 'm', article: 'l', pl: 'samolot', phonetic: 'a-E-re-o', rulePl: '„aereo” zaczyna się od samogłoski a → l’aereo.' },
      { id: 'a12-2', noun: 'volo', gender: 'm', article: 'il', pl: 'lot', phonetic: 'WO-lo', rulePl: '„volo” (r. męski) zaczyna się od v → il volo.' },
      { id: 'a12-3', noun: 'imbarco', gender: 'm', article: 'l', pl: 'boarding / wejście', phonetic: 'im-BAR-ko', rulePl: '„imbarco” zaczyna się od samogłoski i → l’imbarco.' },
      { id: 'a12-4', noun: 'spazio', gender: 'm', article: 'lo', pl: 'przestrzeń / miejsce', phonetic: 'SPA-cjo', rulePl: '„spazio” (r. męski) zaczyna się od sp → lo spazio.' },
      { id: 'a12-5', noun: 'prenotazione', gender: 'f', article: 'la', pl: 'rezerwacja', phonetic: 'pre-no-ta-CJO-ne', rulePl: '„prenotazione” (r. żeński) zaczyna się od p → la prenotazione.' },
      { id: 'a12-6', noun: 'bagaglio', gender: 'm', article: 'il', pl: 'bagaż', phonetic: 'ba-GA-ljo', rulePl: '„bagaglio” (r. męski) zaczyna się od b → il bagaglio.' },
      { id: 'a12-7', noun: 'scelta', gender: 'f', article: 'la', pl: 'wybór', phonetic: 'SZEL-ta', rulePl: '„scelta” jest rodzaju żeńskiego → la scelta.' },
      { id: 'a12-8', noun: 'opinione', gender: 'f', article: 'l', pl: 'opinia / zdanie', phonetic: 'o-pi-NJO-ne', rulePl: '„opinione” zaczyna się od samogłoski o → l’opinione.' },
    ],
  },
  // MODUŁ 7 (CEFR A2)
  {
    id: 'art-13',
    number: 13,
    moduleId: 'mod-7',
    titlePl: 'Wynajem mieszkania',
    themePl: 'Dom, umowa i opłaty',
    companion: 'valeria',
    xpReward: 22,
    items: [
      { id: 'a13-1', noun: 'affitto', gender: 'm', article: 'l', pl: 'czynsz / wynajem', phonetic: 'af-FIT-to', rulePl: '„affitto” zaczyna się od samogłoski a → l’affitto.' },
      { id: 'a13-2', noun: 'contratto', gender: 'm', article: 'il', pl: 'umowa', phonetic: 'kon-TRAT-to', rulePl: '„contratto” (r. męski) zaczyna się od c → il contratto.' },
      { id: 'a13-3', noun: 'caparra', gender: 'f', article: 'la', pl: 'kaucja', phonetic: 'ka-PAR-ra', rulePl: '„caparra” (r. żeński) zaczyna się od c → la caparra.' },
      { id: 'a13-4', noun: 'sgabuzzino', gender: 'm', article: 'lo', pl: 'schowek / komórka', phonetic: 'zga-bud-DZI-no', rulePl: '„sgabuzzino” (r. męski) zaczyna się od sg → lo sgabuzzino.' },
      { id: 'a13-5', noun: 'chiave', gender: 'f', article: 'la', pl: 'klucz', phonetic: 'KJA-we', rulePl: '„chiave” (r. żeński) zaczyna się od ch → la chiave.' },
      { id: 'a13-6', noun: 'ascensore', gender: 'm', article: 'l', pl: 'winda', phonetic: 'a-szen-SO-re', rulePl: '„ascensore” zaczyna się od samogłoski a → l’ascensore.' },
      { id: 'a13-7', noun: 'balcone', gender: 'm', article: 'il', pl: 'balkon', phonetic: 'bal-KO-ne', rulePl: '„balcone” (r. męski) zaczyna się od b → il balcone.' },
      { id: 'a13-8', noun: 'bolletta', gender: 'f', article: 'la', pl: 'rachunek za media', phonetic: 'bol-LET-ta', rulePl: '„bolletta” (r. żeński) zaczyna się od b → la bolletta.' },
    ],
  },
  {
    id: 'art-14',
    number: 14,
    moduleId: 'mod-7',
    titlePl: 'Awarie domowe',
    themePl: 'Hydraulik, sprzęt i naprawy',
    companion: 'orso',
    xpReward: 22,
    items: [
      { id: 'a14-1', noun: 'rubinetto', gender: 'm', article: 'il', pl: 'kran', phonetic: 'ru-bi-NET-to', rulePl: '„rubinetto” (r. męski) zaczyna się od r → il rubinetto.' },
      { id: 'a14-2', noun: 'idraulico', gender: 'm', article: 'l', pl: 'hydraulik', phonetic: 'i-DRAU-li-ko', rulePl: '„idraulico” zaczyna się od samogłoski i → l’idraulico.' },
      { id: 'a14-3', noun: 'lavatrice', gender: 'f', article: 'la', pl: 'pralka', phonetic: 'la-wa-TRI-cze', rulePl: '„lavatrice” (r. żeński) zaczyna się od l → la lavatrice.' },
      { id: 'a14-4', noun: 'scarico', gender: 'm', article: 'lo', pl: 'odpływ / rura', phonetic: 'SKA-ri-ko', rulePl: '„scarico” (r. męski) zaczyna się od sc → lo scarico.' },
      { id: 'a14-5', noun: 'elettricista', gender: 'm', article: 'l', pl: 'elektryk', phonetic: 'e-let-tri-CZIS-ta', rulePl: '„elettricista” zaczyna się od samogłoski e → l’elettricista.' },
      { id: 'a14-6', noun: 'riscaldamento', gender: 'm', article: 'il', pl: 'ogrzewanie', phonetic: 'ris-kal-da-MEN-to', rulePl: '„riscaldamento” (r. męski) zaczyna się od r → il riscaldamento.' },
      { id: 'a14-7', noun: 'spina', gender: 'f', article: 'la', pl: 'wtyczka', phonetic: 'SPI-na', rulePl: '„spina” jest rodzaju żeńskiego → mimo sp zawsze la spina!' },
      { id: 'a14-8', noun: 'interruttore', gender: 'm', article: 'l', pl: 'włącznik światła', phonetic: 'in-ter-rut-TO-re', rulePl: '„interruttore” zaczyna się od samogłoski i → l’interruttore.' },
    ],
  },
  // MODUŁ 8 (CEFR B1)
  {
    id: 'art-15',
    number: 15,
    moduleId: 'mod-8',
    titlePl: 'Urząd i dokumenty',
    themePl: 'Zgłoszenia, paszport i bank',
    companion: 'luca',
    xpReward: 24,
    items: [
      { id: 'a15-1', noun: 'passaporto', gender: 'm', article: 'il', pl: 'paszport', phonetic: 'pas-sa-POR-to', rulePl: '„passaporto” (r. męski) zaczyna się od p → il passaporto.' },
      { id: 'a15-2', noun: 'denuncia', gender: 'f', article: 'la', pl: 'zgłoszenie / zawiadomienie', phonetic: 'de-NUN-cza', rulePl: '„denuncia” (r. żeński) zaczyna się od d → la denuncia.' },
      { id: 'a15-3', noun: 'smarrimento', gender: 'm', article: 'lo', pl: 'zgubienie (dokumentu)', phonetic: 'zmar-ri-MEN-to', rulePl: '„smarrimento” (r. męski) zaczyna się od sm → lo smarrimento.' },
      { id: 'a15-4', noun: 'ambasciata', gender: 'f', article: 'l', pl: 'ambasada', phonetic: 'am-ba-SZA-ta', rulePl: '„ambasciata” zaczyna się od samogłoski a → l’ambasciata.' },
      { id: 'a15-5', noun: 'modulo', gender: 'm', article: 'il', pl: 'formularz', phonetic: 'MO-du-lo', rulePl: '„modulo” (r. męski) zaczyna się od m → il modulo.' },
      { id: 'a15-6', noun: 'firma', gender: 'f', article: 'la', pl: 'podpis', phonetic: 'FIR-ma', rulePl: '„firma” (r. żeński) zaczyna się od f → la firma.' },
      { id: 'a15-7', noun: 'ufficio', gender: 'm', article: 'l', pl: 'urząd / biuro', phonetic: 'uf-FI-czo', rulePl: '„ufficio” zaczyna się od samogłoski u → l’ufficio.' },
      { id: 'a15-8', noun: 'permesso', gender: 'm', article: 'il', pl: 'pozwolenie', phonetic: 'per-MES-so', rulePl: '„permesso” (r. męski) zaczyna się od p → il permesso.' },
    ],
  },
  {
    id: 'art-16',
    number: 16,
    moduleId: 'mod-8',
    titlePl: 'Sytuacje awaryjne',
    themePl: 'Ratunek 112 i pomoc drogowa',
    companion: 'chiara',
    xpReward: 24,
    items: [
      { id: 'a16-1', noun: 'emergenza', gender: 'f', article: 'l', pl: 'nagły wypadek', phonetic: 'e-mer-DŻEN-ca', rulePl: '„emergenza” zaczyna się od samogłoski e → l’emergenza.' },
      { id: 'a16-2', noun: 'soccorso', gender: 'm', article: 'il', pl: 'pomoc / ratunek', phonetic: 'sok-KOR-so', rulePl: '„soccorso” zaczyna się od s + samogłoska o → il soccorso.' },
      { id: 'a16-3', noun: 'ambulanza', gender: 'f', article: 'l', pl: 'karetka', phonetic: 'am-bu-LAN-ca', rulePl: '„ambulanza” zaczyna się od samogłoski a → l’ambulanza.' },
      { id: 'a16-4', noun: 'polizia', gender: 'f', article: 'la', pl: 'policja', phonetic: 'po-li-CI-a', rulePl: '„polizia” (r. żeński) zaczyna się od p → la polizia.' },
      { id: 'a16-5', noun: 'incidente', gender: 'm', article: 'l', pl: 'wypadek drogowy', phonetic: 'in-czi-DEN-te', rulePl: '„incidente” zaczyna się od samogłoski i → l’incidente.' },
      { id: 'a16-6', noun: 'sbaglio', gender: 'm', article: 'lo', pl: 'błąd / pomyłka', phonetic: 'ZBA-ljo', rulePl: '„sbaglio” (r. męski) zaczyna się od sb → lo sbaglio.' },
      { id: 'a16-7', noun: 'gomma', gender: 'f', article: 'la', pl: 'opona', phonetic: 'GOM-ma', rulePl: '„gomma” (r. żeński) zaczyna się od g → la gomma.' },
      { id: 'a16-8', noun: 'indirizzo', gender: 'm', article: 'l', pl: 'adres', phonetic: 'in-di-RIT-co', rulePl: '„indirizzo” zaczyna się od samogłoski i → l’indirizzo.' },
    ],
  },
  // MODUŁ 9 (CEFR B1 - Praca i media)
  {
    id: 'art-17',
    number: 17,
    moduleId: 'mod-9',
    titlePl: 'Biuro i kariera',
    themePl: 'Praca, spotkania i wypłata',
    companion: 'dalia',
    xpReward: 24,
    items: [
      { id: 'a17-1', noun: 'colloquio', gender: 'm', article: 'il', pl: 'rozmowa rekrutacyjna', phonetic: 'kol-LO-kłjo', rulePl: '„colloquio” (r. męski) zaczyna się od c → il colloquio.' },
      { id: 'a17-2', noun: 'stipendio', gender: 'm', article: 'lo', pl: 'wynagrodzenie / pensja', phonetic: 'sti-PEN-djo', rulePl: '„stipendio” (r. męski) zaczyna się od st → lo stipendio.' },
      { id: 'a17-3', noun: 'scadenza', gender: 'f', article: 'la', pl: 'termin / deadline', phonetic: 'ska-DEN-ca', rulePl: '„scadenza” jest rodzaju żeńskiego → mimo sc zawsze la scadenza!' },
      { id: 'a17-4', noun: 'esperienza', gender: 'f', article: 'l', pl: 'doświadczenie', phonetic: 'es-pe-RJEN-ca', rulePl: '„esperienza” zaczyna się od samogłoski e → l’esperienza.' },
      { id: 'a17-5', noun: 'riunione', gender: 'f', article: 'la', pl: 'spotkanie / zebranie', phonetic: 'rju-NJO-ne', rulePl: '„riunione” (r. żeński) zaczyna się od r → la riunione.' },
      { id: 'a17-6', noun: 'progetto', gender: 'm', article: 'il', pl: 'projekt', phonetic: 'pro-DŻET-to', rulePl: '„progetto” (r. męski) zaczyna się od p → il progetto.' },
      { id: 'a17-7', noun: 'obiettivo', gender: 'm', article: 'l', pl: 'cel zawodowy', phonetic: 'o-bjet-TI-wo', rulePl: '„obiettivo” zaczyna się od samogłoski o → l’obiettivo.' },
      { id: 'a17-8', noun: 'stage', gender: 'm', article: 'lo', pl: 'staż / praktyka', phonetic: 'STAŻ', rulePl: '„stage” (r. męski, zapożyczenie) zaczyna się od st → lo stage.' },
    ],
  },
  {
    id: 'art-18',
    number: 18,
    moduleId: 'mod-9',
    titlePl: 'Media i internet',
    themePl: 'Technologia, ekran i wiadomości',
    companion: 'sofia',
    xpReward: 24,
    items: [
      { id: 'a18-1', noun: 'allegato', gender: 'm', article: 'l', pl: 'załącznik', phonetic: 'al-le-GA-to', rulePl: '„allegato” zaczyna się od samogłoski a → l’allegato.' },
      { id: 'a18-2', noun: 'schermo', gender: 'm', article: 'lo', pl: 'ekran / monitor', phonetic: 'SKER-mo', rulePl: '„schermo” (r. męski) zaczyna się od sc → lo schermo.' },
      { id: 'a18-3', noun: 'password', gender: 'f', article: 'la', pl: 'hasło', phonetic: 'PAS-łord', rulePl: 'W języku włoskim „password” jest rodzaju żeńskiego → la password.' },
      { id: 'a18-4', noun: 'giornale', gender: 'm', article: 'il', pl: 'gazeta', phonetic: 'dżor-NA-le', rulePl: '„giornale” (r. męski) zaczyna się od g → il giornale.' },
      { id: 'a18-5', noun: 'abbonamento', gender: 'm', article: 'l', pl: 'subskrypcja / abonament', phonetic: 'ab-bo-na-MEN-to', rulePl: '„abbonamento” zaczyna się od samogłoski a → l’abbonamento.' },
      { id: 'a18-6', noun: 'notizia', gender: 'f', article: 'la', pl: 'wiadomość / news', phonetic: 'no-TI-cja', rulePl: '„notizia” (r. żeński) zaczyna się od n → la notizia.' },
      { id: 'a18-7', noun: 'sito', gender: 'm', article: 'il', pl: 'strona internetowa', phonetic: 'SI-to', rulePl: '„sito” zaczyna się od s + samogłoska i → il sito.' },
      { id: 'a18-8', noun: 'smartphone', gender: 'm', article: 'lo', pl: 'smartfon', phonetic: 'ZMAR-tfon', rulePl: '„smartphone” (r. męski) zaczyna się od sm → lo smartphone.' },
    ],
  },
  // MODUŁ 10 (CEFR B1)
  {
    id: 'art-19',
    number: 19,
    moduleId: 'mod-10',
    titlePl: 'Emocje i marzenia',
    themePl: 'Uczucia, odwaga i psychologia',
    companion: 'gatto',
    xpReward: 25,
    items: [
      { id: 'a19-1', noun: 'sogno', gender: 'm', article: 'il', pl: 'marzenie / sen', phonetic: 'SO-njo', rulePl: '„sogno” zaczyna się od s + o (samogłoska!) → il sogno.' },
      { id: 'a19-2', noun: 'speranza', gender: 'f', article: 'la', pl: 'nadzieja', phonetic: 'spe-RAN-ca', rulePl: '„speranza” jest rodzaju żeńskiego → la speranza.' },
      { id: 'a19-3', noun: 'emozione', gender: 'f', article: 'l', pl: 'emocja / wzruszenie', phonetic: 'e-mo-CJO-ne', rulePl: '„emozione” zaczyna się od samogłoski e → l’emozione.' },
      { id: 'a19-4', noun: 'psicologo', gender: 'm', article: 'lo', pl: 'psycholog', phonetic: 'psi-KO-lo-go', rulePl: '„psicologo” (r. męski) zaczyna się od ps → lo psicologo!' },
      { id: 'a19-5', noun: 'coraggio', gender: 'm', article: 'il', pl: 'odwaga', phonetic: 'ko-RAD-dżo', rulePl: '„coraggio” (r. męski) zaczyna się od c → il coraggio.' },
      { id: 'a19-6', noun: 'paura', gender: 'f', article: 'la', pl: 'strach / obawa', phonetic: 'pa-U-ra', rulePl: '„paura” (r. żeński) zaczyna się od p → la paura.' },
      { id: 'a19-7', noun: 'entusiasmo', gender: 'm', article: 'l', pl: 'entuzjazm', phonetic: 'en-tu-ZJAS-mo', rulePl: '„entusiasmo” zaczyna się od samogłoski e → l’entusiasmo.' },
      { id: 'a19-8', noun: 'stress', gender: 'm', article: 'lo', pl: 'stres', phonetic: 'stres', rulePl: '„stress” (r. męski) zaczyna się od st → lo stress.' },
    ],
  },
  {
    id: 'art-20',
    number: 20,
    moduleId: 'mod-10',
    titlePl: 'Sztuka i kultura',
    themePl: 'Wystawy, muzea i inspiracje',
    companion: 'valeria',
    xpReward: 25,
    items: [
      { id: 'a20-1', noun: 'mostra', gender: 'f', article: 'la', pl: 'wystawa', phonetic: 'MOS-tra', rulePl: '„mostra” (r. żeński) zaczyna się od m → la mostra.' },
      { id: 'a20-2', noun: 'capolavoro', gender: 'm', article: 'il', pl: 'arcydzieło', phonetic: 'ka-po-la-WO-ro', rulePl: '„capolavoro” (r. męski) zaczyna się od c → il capolavoro.' },
      { id: 'a20-3', noun: 'arte', gender: 'f', article: 'l', pl: 'sztuka', phonetic: 'AR-te', rulePl: '„arte” zaczyna się od samogłoski a → l’arte.' },
      { id: 'a20-4', noun: 'scultore', gender: 'm', article: 'lo', pl: 'rzeźbiarz', phonetic: 'skul-TO-re', rulePl: '„scultore” (r. męski) zaczyna się od sc → lo scultore.' },
      { id: 'a20-5', noun: 'dipinto', gender: 'm', article: 'il', pl: 'obraz / malowidło', phonetic: 'di-PIN-to', rulePl: '„dipinto” (r. męski) zaczyna się od d → il dipinto.' },
      { id: 'a20-6', noun: 'scultura', gender: 'f', article: 'la', pl: 'rzeźba', phonetic: 'skul-TU-ra', rulePl: '„scultura” jest rodzaju żeńskiego — mimo sc używamy „la”!' },
      { id: 'a20-7', noun: 'opera', gender: 'f', article: 'l', pl: 'opera / dzieło', phonetic: 'O-pe-ra', rulePl: '„opera” zaczyna się od samogłoski o → l’opera.' },
      { id: 'a20-8', noun: 'stile', gender: 'm', article: 'lo', pl: 'styl', phonetic: 'STI-le', rulePl: '„stile” (r. męski) zaczyna się od st → lo stile.' },
    ],
  },
  // MODUŁ 11 (CEFR B2)
  {
    id: 'art-21',
    number: 21,
    moduleId: 'mod-11',
    titlePl: 'Debata i argumenty',
    themePl: 'Logika, hipotezy i dyskusja',
    companion: 'luca',
    xpReward: 26,
    items: [
      { id: 'a21-1', noun: 'ipotesi', gender: 'f', article: 'l', pl: 'hipoteza', phonetic: 'i-PO-te-zi', rulePl: '„ipotesi” zaczyna się od samogłoski i → l’ipotesi.' },
      { id: 'a21-2', noun: 'compromesso', gender: 'm', article: 'il', pl: 'kompromis', phonetic: 'kom-pro-MES-so', rulePl: '„compromesso” (r. męski) zaczyna się od c → il compromesso.' },
      { id: 'a21-3', noun: 'conseguenza', gender: 'f', article: 'la', pl: 'konsekwencja', phonetic: 'kon-se-GŁEN-ca', rulePl: '„conseguenza” (r. żeński) zaczyna się od c → la conseguenza.' },
      { id: 'a21-4', noun: 'scopo', gender: 'm', article: 'lo', pl: 'cel / zamiar', phonetic: 'SKO-po', rulePl: '„scopo” (r. męski) zaczyna się od sc → lo scopo.' },
      { id: 'a21-5', noun: 'argomento', gender: 'm', article: 'l', pl: 'argument / temat', phonetic: 'ar-go-MEN-to', rulePl: '„argomento” zaczyna się od samogłoski a → l’argomento.' },
      { id: 'a21-6', noun: 'discorso', gender: 'm', article: 'il', pl: 'przemówienie / wywód', phonetic: 'dis-KOR-so', rulePl: '„discorso” (r. męski) zaczyna się od d → il discorso.' },
      { id: 'a21-7', noun: 'sfida', gender: 'f', article: 'la', pl: 'wyzwanie', phonetic: 'SFI-da', rulePl: '„sfida” jest rodzaju żeńskiego → la sfida.' },
      { id: 'a21-8', noun: 'sviluppo', gender: 'm', article: 'lo', pl: 'rozwój', phonetic: 'zwi-LUP-po', rulePl: '„sviluppo” (r. męski) zaczyna się od sv → lo sviluppo.' },
    ],
  },
  {
    id: 'art-22',
    number: 22,
    moduleId: 'mod-11',
    titlePl: 'Prawo i ekologia B2',
    themePl: 'Społeczeństwo, budżet i klimat',
    companion: 'dalia',
    xpReward: 26,
    items: [
      { id: 'a22-1', noun: 'ambiente', gender: 'm', article: 'l', pl: 'środowisko naturalne', phonetic: 'am-BJEN-te', rulePl: '„ambiente” zaczyna się od samogłoski a → l’ambiente.' },
      { id: 'a22-2', noun: 'bilancio', gender: 'm', article: 'il', pl: 'budżet / bilans', phonetic: 'bi-LAN-czo', rulePl: '„bilancio” (r. męski) zaczyna się od b → il bilancio.' },
      { id: 'a22-3', noun: 'riforma', gender: 'f', article: 'la', pl: 'reforma', phonetic: 'ri-FOR-ma', rulePl: '„riforma” (r. żeński) zaczyna się od r → la riforma.' },
      { id: 'a22-4', noun: 'spreco', gender: 'm', article: 'lo', pl: 'marnotrawstwo', phonetic: 'SPRE-ko', rulePl: '„spreco” (r. męski) zaczyna się od sp → lo spreco.' },
      { id: 'a22-5', noun: 'diritto', gender: 'm', article: 'il', pl: 'prawo / uprawnienie', phonetic: 'di-RIT-to', rulePl: '„diritto” (r. męski) zaczyna się od d → il diritto.' },
      { id: 'a22-6', noun: 'economia', gender: 'f', article: 'l', pl: 'gospodarka / ekonomia', phonetic: 'e-ko-no-MI-a', rulePl: '„economia” zaczyna się od samogłoski e → l’economia.' },
      { id: 'a22-7', noun: 'crescita', gender: 'f', article: 'la', pl: 'wzrost', phonetic: 'KRE-szi-ta', rulePl: '„crescita” (r. żeński) zaczyna się od c → la crescita.' },
      { id: 'a22-8', noun: 'sciopero', gender: 'm', article: 'lo', pl: 'strajk', phonetic: 'SZO-pe-ro', rulePl: '„sciopero” (r. męski) zaczyna się od sc → lo sciopero.' },
    ],
  },
  // MODUŁ 12 (CEFR B2)
  {
    id: 'art-23',
    number: 23,
    moduleId: 'mod-12',
    titlePl: 'Włoski bar i humor',
    themePl: 'Codzienne scenki i wyrażenia',
    companion: 'marco',
    xpReward: 28,
    items: [
      { id: 'a23-1', noun: 'bancone', gender: 'm', article: 'il', pl: 'lada barowa', phonetic: 'ban-KO-ne', rulePl: '„bancone” (r. męski) zaczyna się od b → il bancone.' },
      { id: 'a23-2', noun: 'chiacchierata', gender: 'f', article: 'la', pl: 'pogawędka', phonetic: 'kjak-kje-RA-ta', rulePl: '„chiacchierata” (r. żeński) zaczyna się od ch → la chiacchierata.' },
      { id: 'a23-3', noun: 'aperitivo', gender: 'm', article: 'l', pl: 'aperitif', phonetic: 'a-pe-ri-TI-wo', rulePl: '„aperitivo” zaczyna się od samogłoski a → l’aperitivo.' },
      { id: 'a23-4', noun: 'spuntino', gender: 'm', article: 'lo', pl: 'przekąska', phonetic: 'spun-TI-no', rulePl: '„spuntino” (r. męski) zaczyna się od sp → lo spuntino.' },
      { id: 'a23-5', noun: 'proverbio', gender: 'm', article: 'il', pl: 'przysłowie', phonetic: 'pro-WER-bjo', rulePl: '„proverbio” (r. męski) zaczyna się od p → il proverbio.' },
      { id: 'a23-6', noun: 'battuta', gender: 'f', article: 'la', pl: 'żart / cięta riposta', phonetic: 'bat-TU-ta', rulePl: '„battuta” (r. żeński) zaczyna się od b → la battuta.' },
      { id: 'a23-7', noun: 'ironia', gender: 'f', article: 'l', pl: 'ironia', phonetic: 'i-ro-NI-a', rulePl: '„ironia” zaczyna się od samogłoski i → l’ironia.' },
      { id: 'a23-8', noun: 'slang', gender: 'm', article: 'lo', pl: 'slang / język potoczny', phonetic: 'zlang', rulePl: '„slang” (r. męski) zaczyna się od sl → lo slang.' },
    ],
  },
  {
    id: 'art-24',
    number: 24,
    moduleId: 'mod-12',
    titlePl: 'Kino i regiony Włoch',
    themePl: 'Festiwale, muzyka i tradycje',
    companion: 'panda',
    xpReward: 28,
    items: [
      { id: 'a24-1', noun: 'regista', gender: 'm', article: 'il', pl: 'reżyser', phonetic: 're-DŻIS-ta', rulePl: 'Uwaga: „regista” kończy się na -a, ale tu oznacza reżysera (r. męski) → il regista!' },
      { id: 'a24-2', noun: 'sagra', gender: 'f', article: 'la', pl: 'lokalny festyn', phonetic: 'SA-gra', rulePl: '„sagra” (r. żeński) zaczyna się od s+samogłoska → la sagra.' },
      { id: 'a24-3', noun: 'applauso', gender: 'm', article: 'l', pl: 'oklaski / brawa', phonetic: 'ap-PLAU-zo', rulePl: '„applauso” zaczyna się od samogłoski a → l’applauso.' },
      { id: 'a24-4', noun: 'spettacolo', gender: 'm', article: 'lo', pl: 'spektakl / widowisko', phonetic: 'spet-TA-ko-lo', rulePl: '„spettacolo” (r. męski) zaczyna się od sp → lo spettacolo.' },
      { id: 'a24-5', noun: 'dialetto', gender: 'm', article: 'il', pl: 'dialekt regionalny', phonetic: 'dja-LET-to', rulePl: '„dialetto” (r. męski) zaczyna się od d → il dialetto.' },
      { id: 'a24-6', noun: 'tradizione', gender: 'f', article: 'la', pl: 'tradycja', phonetic: 'tra-di-CJO-ne', rulePl: '„tradizione” (r. żeński) zaczyna się od t → la tradizione.' },
      { id: 'a24-7', noun: 'atmosfera', gender: 'f', article: 'l', pl: 'atmosfera / klimat', phonetic: 'at-mos-FE-ra', rulePl: '„atmosfera” zaczyna się od samogłoski a → l’atmosfera.' },
      { id: 'a24-8', noun: 'scenario', gender: 'm', article: 'lo', pl: 'sceneria / tło', phonetic: 'sze-NA-rjo', rulePl: '„scenario” (r. męski) zaczyna się od sc → lo scenario.' },
    ],
  },
];
