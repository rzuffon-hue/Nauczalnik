import { CourseModule, PathNode } from '../types/course';
import { MODULE_1 } from './module1Data';
import { MODULE_2 } from './module2Data';
import { MODULES_3_TO_6 } from './modules3to6Data';
import { MODULES_7_TO_9 } from './modules7to9Data';
import { MODULE_3_BASICS, MODULE_9_WORK_MEDIA } from './newModulesData';
import { expandCourseWithVocabWarmups } from '../utils/vocabScaffold';

export interface GrammarRuleCard {
  id: string;
  moduleRef: string;
  title: string;
  summary: string;
  examples: Array<{ it: string; pl: string }>;
}

export const GRAMMAR_GUIDE: GrammarRuleCard[] = [
  {
    id: 'articles-singular',
    moduleRef: 'Moduł 1 · Intro',
    title: 'Rodzajniki określone w liczbie pojedynczej',
    summary:
      'Włoski ma cztery podstawowe formy: il (r. męski przed spółgłoską), lo (r. męski przed s+spółgłoska, z, gn, ps), la (r. żeński przed spółgłoską) oraz l’ (przed samogłoską w obu rodzajach).',
    examples: [
      { it: 'il caffè / il padre', pl: 'kawa / ojciec (r. męski)' },
      { it: 'lo studente / lo zaino', pl: 'student / plecak (s+spółgłoska, z)' },
      { it: 'la pizza / la sorella', pl: 'pizza / siostra (r. żeński)' },
      { it: "l'amico / l'acqua", pl: 'przyjaciel / woda (przed samogłoską)' },
    ],
  },
  {
    id: 'essere-avere',
    moduleRef: 'Moduł 1 · Intro',
    title: 'Czasowniki essere (być) i avere (mieć)',
    summary:
      'Dwa najważniejsze czasowniki nieregularne. Pamiętaj, że po włosku zaimki osobowe (io, tu, lui/lei) często się pomija, bo końcówka czasownika wskazuje osobę.',
    examples: [
      { it: 'Io sono, tu sei, lui/lei è', pl: 'Ja jestem, ty jesteś, on/ona jest' },
      { it: 'Noi siamo, voi siete, loro sono', pl: 'My jesteśmy, wy jesteście, oni są' },
      { it: 'Io ho, tu hai, lui/lei ha', pl: 'Ja mam, ty masz, on/ona ma' },
    ],
  },
  {
    id: 'present-tense',
    moduleRef: 'Moduł 2 · Intro',
    title: 'Czas teraźniejszy: -are, -ere, -ire',
    summary:
      'Regularne czasowniki dzielą się na 3 koniugacje. W 1. os. l. poj. wszystkie kończą się na -o (parlo, prendo, dormo), a w 2. os. na -i (parli, prendi, dormi). Część czasowników -ire (capire, finire) przyjmuje wstawkę -isc-.',
    examples: [
      { it: 'parlare → parlo, parli, parla', pl: 'mówić → mówię, mówisz, mówi' },
      { it: 'prendere → prendo, prendi, prende', pl: 'brać → biorę, bierzesz, bierze' },
      { it: 'capire → capisco, capisci, capisce', pl: 'rozumieć → rozumiem, rozumiesz, rozumie' },
    ],
  },
  {
    id: 'numbers-calendar-colors',
    moduleRef: 'Moduł 3 · A1',
    title: 'Liczby, godziny, kalendarz i kolory',
    summary:
      'Dziesiątki przed „uno” i „otto” tracą ostatnią samogłoskę (ventuno, trentotto). Przy dniach powtarzalnych stawiamy rodzajnik (il lunedì), a kolory blu, rosa i viola są zawsze nieodmienne.',
    examples: [
      { it: "È l'una / Sono le otto e mezza", pl: 'Jest pierwsza / Jest wpół do dziewiątej' },
      { it: 'Il lunedì / Ad aprile / D’estate', pl: 'W poniedziałki / W kwietniu / Latem' },
      { it: 'due case bianche / due scarpe blu', pl: 'dwa białe domy / dwa granatowe buty' },
    ],
  },
  {
    id: 'articles-plural',
    moduleRef: 'Moduł 4 · A1',
    title: 'Rodzajniki określone w liczbie mnogiej',
    summary:
      'W liczbie mnogiej il przechodzi w i, lo oraz l’ (r. męski) przechodzą w gli, a la oraz l’ (r. żeński) w le.',
    examples: [
      { it: 'i ragazzi / i libri', pl: 'chłopcy / książki' },
      { it: 'gli studenti / gli amici', pl: 'studenci / przyjaciele' },
      { it: 'le case / le amiche', pl: 'domy / przyjaciółki' },
    ],
  },
  {
    id: 'reflexive-verbs',
    moduleRef: 'Moduł 4 · A1',
    title: 'Czasowniki zwrotne (Verbi riflessivi)',
    summary:
      'Opisują czynności codzienne wykonywane na sobie (svegliarsi, alzarsi, vestirsi). Przed czasownikiem stawiamy zaimek zwrotny: mi, ti, si, ci, vi, si.',
    examples: [
      { it: 'Mi sveglio alle sette.', pl: 'Budzę się o siódmej.' },
      { it: 'Come ti chiami?', pl: 'Jak się nazywasz?' },
      { it: 'Ci prepariamo per uscire.', pl: 'Przygotowujemy się do wyjścia.' },
    ],
  },
  {
    id: 'direct-pronouns',
    moduleRef: 'Moduł 5 · A1',
    title: 'Zaimki dopełnienia bliższego (Pronomi diretti)',
    summary:
      'Zamiast powtarzać rzeczownik, używamy krótkich zaimków przed czasownikiem: lo (go), la (ją), li (ich), le (je), mi (mnie), ti (cię).',
    examples: [
      { it: 'Compri il pane? Sì, lo compro.', pl: 'Kupujesz chleb? Tak, kupuję go.' },
      { it: 'Vedi Maria? Sì, la vedo.', pl: 'Widzisz Marię? Tak, widzę ją.' },
    ],
  },
  {
    id: 'future-tense',
    moduleRef: 'Moduł 5 · A1',
    title: 'Czas przyszły (Il futuro semplice)',
    summary:
      'Służy do mówienia o planach i przyszłości. Czasowniki -are i -ere otrzymują końcówki -erò, -erai, -erà, a -ire przyjmuje -irò, -irai, -irà.',
    examples: [
      { it: 'Domani parlerò italiano.', pl: 'Jutro będę mówić po włosku.' },
      { it: 'Andrò a Roma.', pl: 'Pojadę do Rzymu. (nieregularny: andare)' },
    ],
  },
  {
    id: 'passato-imperfetto',
    moduleRef: 'Moduł 6 · A2',
    title: 'Passato prossimo vs Imperfetto',
    summary:
      'Passato prossimo (ho mangiato, sono andato) opisuje zdarzenia jednorazowe i zakończone. Imperfetto (mangiavo, andavo, ero) opisuje nawyki z przeszłości, tło sytuacji i stany ciągłe.',
    examples: [
      { it: 'Ieri ho visto un film.', pl: 'Wczoraj obejrzałem film. (zdarzenie)' },
      { it: 'Da bambino giocavo sempre.', pl: 'Jako dziecko zawsze się bawiłem. (nawyk)' },
    ],
  },
  {
    id: 'housing-repairs',
    moduleRef: 'Moduł 7 · A2',
    title: 'Usterki w domu: mi si è rotto / non funziona',
    summary:
      'Gdy coś psuje się znienacka w mieszkaniu, Włosi używają konstrukcji zwrotnej z zaimkiem osobowym (mi si è rotto / rotta) — pamiętając o uzgodnieniu rodzaju imiesłowu (-o męski, -a żeński).',
    examples: [
      { it: 'Mi si è rotta la lavatrice.', pl: 'Zepsuła mi się pralka. (r. żeński)' },
      { it: 'Il rubinetto del bagno perde acqua.', pl: 'Kran w łazience przecieka.' },
    ],
  },
  {
    id: 'emergency-procedures',
    moduleRef: 'Moduł 8 · B1',
    title: 'Zgłoszenia urzędowe i awarie w podróży',
    summary:
      'Na komisariacie i w urzędach dominują grzecznościowe formy „Lei” (Può rilasciare…, Devo sporgere denuncia) oraz bezosobowa 3. os. l.mn. przy kradzieży („Mi hanno rubato…”).',
    examples: [
      { it: 'Vorrei sporgere denuncia per smarrimento.', pl: 'Chciałbym zgłosić zaginięcie dokumentów.' },
      { it: 'Mi hanno rubato il portafoglio.', pl: 'Ukradziono mi portfel.' },
    ],
  },
  {
    id: 'combined-pronouns-work',
    moduleRef: 'Moduł 9 · B1',
    title: 'Zaimki złożone (me lo, glielo) i bezosobowe si',
    summary:
      'Gdy łączymy komu + co w pracy lub rozmowie, mi/ti/ci/vi zmieniają -i na -e (me lo mandi, te la spiego), a gli/le łączą się z lo/la/li/le w jeden wyraz: glielo, gliela.',
    examples: [
      { it: 'Te lo mando subito in allegato.', pl: 'Wysyłam Ci to od razu w załączniku.' },
      { it: 'Si consiglia di cambiare la password.', pl: 'Zaleca się zmianę hasła.' },
    ],
  },
  {
    id: 'congiuntivo',
    moduleRef: 'Moduł 10 · B1',
    title: 'Tryb łączący (Congiuntivo presente)',
    summary:
      'Występuje po wyrażeniach opinii, wątpliwości, nadziei i emocji (penso che, spero che, credo che). W liczbie pojedynczej dla -are ma końcówkę -i, a dla -ere/-ire końcówkę -a.',
    examples: [
      { it: 'Penso che lui parli bene.', pl: 'Myślę, że on dobrze mówi.' },
      { it: 'Spero che tu stia meglio.', pl: 'Mam nadzieję, że czujesz się lepiej.' },
    ],
  },
  {
    id: 'periodo-ipotetico',
    moduleRef: 'Moduł 11 · B2',
    title: 'Zdania warunkowe (Periodo ipotetico)',
    summary:
      'Do gdybania o teraźniejszości/przyszłości (II tryb) używamy: Se + Congiuntivo imperfetto, Condizionale presente. Do nierealnej przeszłości (III tryb): Se + Congiuntivo trapassato, Condizionale passato.',
    examples: [
      { it: 'Se avessi tempo, viaggerei di più.', pl: 'Gdybym miał czas, podróżowałbym więcej.' },
      { it: 'Se fossi partito prima, non avrei perso il treno.', pl: 'Gdybym wyjechał wcześniej, nie spóźniłbym się na pociąg.' },
    ],
  },
  {
    id: 'spoken-interjections',
    moduleRef: 'Moduł 12 · B2',
    title: 'Żywe wykrzykniki i mowa potoczna',
    summary:
      'Naturalność włoskiego dialogu budują krótkie partykuły i reakcje: magari (oby/chciałoby się), boh (nie mam pojęcia), dai (no dalej/serio?), figurati (nie ma za co) i menomale (całe szczęście).',
    examples: [
      { it: 'Ma figurati, non c’è di che!', pl: 'Ależ nie ma za co, drobiazg!' },
      { it: 'Menomale che siamo arrivati in tempo!', pl: 'Całe szczęście, że zdążyliśmy na czas!' },
    ],
  },
];

function repositionModule(
  base: CourseModule,
  nextId: string,
  nextNumber: number,
  overrides: {
    title: string;
    description: string;
    accentColor?: CourseModule['accentColor'];
    nodes?: PathNode[];
  }
): CourseModule {
  const sourceNodes = overrides.nodes ?? base.nodes;
  return {
    ...base,
    id: nextId,
    number: nextNumber,
    title: overrides.title,
    description: overrides.description,
    accentColor: overrides.accentColor ?? base.accentColor,
    nodes: sourceNodes.map((n, index) => ({
      ...n,
      moduleId: nextId,
      order: index + 1,
    })),
  };
}

// Split legacy 10-section Module 1 cleanly by sectionNumber (1-5 -> mod-1, 6-10 -> mod-2)
const mod1RawNodes = MODULE_1.nodes.filter((n) => (n.sectionNumber ?? 1) <= 5);
const mod2RawNodes = MODULE_1.nodes.filter((n) => (n.sectionNumber ?? 6) >= 6);

const mod1FirstHalfNodes: PathNode[] = mod1RawNodes.map((n, idx) =>
  idx === mod1RawNodes.length - 1
    ? {
        ...n,
        kind: 'trophy',
        title: 'Trofeum Modułu 1',
        subtitle: 'Podsumowanie powitań, rodziny i cech charakteru',
      }
    : n
);

const mod2IntroNodes: PathNode[] = mod2RawNodes.map((n, idx) => {
  const nextSec = (n.sectionNumber ?? 6) - 5;
  const isFinal = idx === mod2RawNodes.length - 1;
  return {
    ...n,
    moduleId: 'mod-2',
    order: idx + 1,
    sectionNumber: nextSec,
    ...(isFinal
      ? {
          title: 'Trofeum Modułu 2',
          subtitle: 'Finałowy sprawdzian poziomu Intro: miasto, targ i zakupy',
        }
      : {}),
  };
});

const legacyMod2Daily = MODULE_2;
const legacyMod3CityHealth = MODULES_3_TO_6[0];
const legacyMod4Past = MODULES_3_TO_6[1];
const legacyMod5B1 = MODULES_3_TO_6[2];
const legacyMod6B2 = MODULES_3_TO_6[3];
const legacyMod7Housing = MODULES_7_TO_9[0];
const legacyMod8Emergency = MODULES_7_TO_9[1];
const legacyMod9Spoken = MODULES_7_TO_9[2];

// Strictly ordered progression: Intro (1-2) -> A1 (3-5) -> A2 (6-7) -> B1 (8-10) -> B2 (11-12)
const RAW_ITALIAN_COURSE: CourseModule[] = [
  // 1. CEFR Intro
  repositionModule(MODULE_1, 'mod-1', 1, {
    title: 'Pierwsze kroki: kawiarnia, powitania i bliscy',
    description:
      '5 sekcji (39 kroków): spokojny start ze słówkami i rodzajnikami przed zdaniami — kawiarnia, powitania i forma Lei, pochodzenie, rodzina oraz charaktery.',
    accentColor: 'emerald',
    nodes: mod1FirstHalfNodes,
  }),
  // 2. CEFR Intro
  {
    id: 'mod-2',
    number: 2,
    cefr: 'CEFR Intro',
    title: 'Miasto, zakupy na targu i czas teraźniejszy',
    description:
      '5 sekcji (40 kroków): etapy słownictwa i dopasowań przed każdym tematem — miejsca w okolicy, nauka i koniugacje (-are/-ere/-ire), targ, butik oraz droga.',
    accentColor: 'emerald',
    vocabList: MODULE_1.vocabList.slice(5),
    nodes: mod2IntroNodes,
  },
  // 3. CEFR A1 (NEW: Numbers, Clock, Days, Months, Seasons, Full Colors)
  {
    ...MODULE_3_BASICS,
    description:
      '4 sekcje (24 kroki): pełne etapy utrwalania liczb, godzin, dni tygodnia, miesięcy, pór roku i kolorów zanim pojawią się w zdaniach.',
  },
  // 4. CEFR A1
  repositionModule(legacyMod2Daily, 'mod-4', 4, {
    title: 'Życie codzienne: kuchnia, rutyna i podróże',
    description:
      '4 sekcje (28 kroków): najpierw słownictwo i pary PL↔IT, potem zdania — trattoria, liczba mnoga i zakupy, rutyna dnia z czasownikami zwrotnymi oraz podróże.',
    accentColor: 'sky',
  }),
  // 5. CEFR A1
  repositionModule(legacyMod3CityHealth, 'mod-5', 5, {
    title: 'Sprawy w mieście, zdrowie i czas przyszły',
    description:
      '4 sekcje (24 kroki): najpierw nauka wyrazów i słuchania, potem praktyka — płatności, zaimki dopełnienia, apteka oraz futuro semplice.',
    accentColor: 'sky',
  }),
  // 6. CEFR A2
  repositionModule(legacyMod4Past, 'mod-6', 6, {
    title: 'Przeszłość, wspomnienia i wyrażanie opinii',
    description:
      '4 sekcje (24 kroki): rozbudowane rozgrzewki słowne i dopasowania przed passato prossimo, imperfetto, opiniami i logistyką podróży A2.',
    accentColor: 'violet',
  }),
  // 7. CEFR A2
  repositionModule(legacyMod7Housing, 'mod-7', 7, {
    title: 'Mieszkanie, wynajem, rachunki i usterki',
    description:
      '3 sekcje (18 kroków): spokojna nauka słownictwa najmu, kaucji, rachunków i usterek domowych przed dialogami z właścicielem i sąsiadami.',
    accentColor: 'violet',
  }),
  // 8. CEFR B1
  repositionModule(legacyMod8Emergency, 'mod-8', 8, {
    title: 'Sytuacje awaryjne, dokumenty, bank i urząd',
    description:
      '3 sekcje (18 kroków): najpierw etapy słów i skojarzeń, potem zgłoszenia na komisariacie, w ambasadzie, banku i podczas pomocy drogowej.',
    accentColor: 'rose',
  }),
  // 9. CEFR B1 (NEW: Work, Career, Digital World & Media)
  {
    ...MODULE_9_WORK_MEDIA,
    description:
      '3 sekcje (18 kroków): najpierw kluczowe słownictwo biurowe, medialne i zespołowe, następnie rozmowy o pracę, weryfikacja informacji i zaimki złożone.',
  },
  // 10. CEFR B1
  repositionModule(legacyMod5B1, 'mod-10', 10, {
    title: 'Emocje, marzenia i tryb łączący congiuntivo',
    description:
      '3 sekcje (18 kroków): dwa etapy utrwalania wyrazów przed zdaniami — ambicje i rady w condizionale, congiuntivo presente oraz kultura i cui.',
    accentColor: 'rose',
  }),
  // 11. CEFR B2
  repositionModule(legacyMod6B2, 'mod-11', 11, {
    title: 'Debata, argumentacja i tryby warunkowe',
    description:
      '3 sekcje (18 kroków): słownictwo i zwroty argumentacyjne w osobnych etapach przed II/III trybem warunkowym, stroną bierną i idiomami B2.',
    accentColor: 'indigo',
  }),
  // 12. CEFR B2
  repositionModule(legacyMod9Spoken, 'mod-12', 12, {
    title: 'Żywy język potoczny, humor i kultura regionalna',
    description:
      '3 sekcje (18 kroków): poznaj potoczne hasła, wykrzykniki i słówka regionalne w osobnych etapach przed swobodnymi dialogami i scenkami z baru.',
    accentColor: 'indigo',
  }),
];

export const ITALIAN_COURSE: CourseModule[] =
  expandCourseWithVocabWarmups(RAW_ITALIAN_COURSE);
