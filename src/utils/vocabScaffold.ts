import {
  CourseModule,
  Exercise,
  ListeningChoiceExercise,
  MatchPairsExercise,
  MultipleChoiceExercise,
  PathNode,
  VocabEntry,
} from '../types/course';
import { SECTION_VOCAB_BANKS, ScaffoldVocabItem } from '../data/sectionVocabBanks';
import { ITALIAN_PRE_SENTENCE_GLOSSARY } from '../data/italianVocabGlossary';

const SENTENCE_FIRST_TYPES = new Set([
  'word-bank',
  'fill-blank',
  'listening-bank',
  'speaking',
  'type-answer',
]);

function pickDistractors(
  target: ScaffoldVocabItem,
  pool: ScaffoldVocabItem[],
  field: 'pl' | 'it',
  count: number = 3,
  seed: number = 0
): string[] {
  const seen = new Set<string>([target[field].trim().toLowerCase()]);
  const result: string[] = [];

  for (let offset = 1; offset <= pool.length && result.length < count; offset++) {
    const candidate = pool[(seed + offset) % pool.length];
    const value = candidate[field].trim();
    const norm = value.toLowerCase();
    if (value && !seen.has(norm)) {
      seen.add(norm);
      result.push(value);
    }
  }

  return result;
}

function rotateOptions(
  correctValue: string,
  distractors: string[],
  shift: number
): { options: string[]; correctOptionIndex: number } {
  const raw = [correctValue, ...distractors];
  const k = raw.length > 0 ? Math.abs(shift) % raw.length : 0;
  const options = [...raw.slice(k), ...raw.slice(0, k)];
  return {
    options,
    correctOptionIndex: options.indexOf(correctValue),
  };
}

function buildItToPlMc(
  id: string,
  item: ScaffoldVocabItem,
  pool: ScaffoldVocabItem[],
  topic: string,
  seed: number
): MultipleChoiceExercise {
  const distractors = pickDistractors(item, pool, 'pl', 3, seed);
  const { options, correctOptionIndex } = rotateOptions(item.pl, distractors, seed);
  return {
    id,
    type: 'multiple-choice',
    prompt: 'Poznaj nowe słowo — wybierz polskie znaczenie:',
    sourcePhrase: item.it,
    ...(item.emoji ? { visualEmoji: item.emoji } : {}),
    options,
    correctOptionIndex,
    grammarTopic: topic,
    grammarNote: `„${item.it}” (${item.phonetic}) znaczy „${item.pl}”. ${item.note}`,
    italianAudioText: item.it,
    phoneticHint: item.phonetic,
  };
}

function buildPlToItMc(
  id: string,
  item: ScaffoldVocabItem,
  pool: ScaffoldVocabItem[],
  topic: string,
  seed: number
): MultipleChoiceExercise {
  const distractors = pickDistractors(item, pool, 'it', 3, seed + 2);
  const { options, correctOptionIndex } = rotateOptions(item.it, distractors, seed + 1);
  return {
    id,
    type: 'multiple-choice',
    prompt: 'Wybierz włoski odpowiednik tego słowa:',
    sourcePhrase: item.pl,
    ...(item.emoji ? { visualEmoji: item.emoji } : {}),
    options,
    correctOptionIndex,
    grammarTopic: topic,
    grammarNote: `Po polsku „${item.pl}” to po włosku „${item.it}” (${item.phonetic}). ${item.note}`,
    italianAudioText: item.it,
    phoneticHint: item.phonetic,
  };
}

function buildListeningWord(
  id: string,
  item: ScaffoldVocabItem,
  pool: ScaffoldVocabItem[],
  topic: string,
  seed: number
): ListeningChoiceExercise {
  const distractors = pickDistractors(item, pool, 'it', 3, seed + 3);
  const { options, correctOptionIndex } = rotateOptions(item.it, distractors, seed + 2);
  return {
    id,
    type: 'listening-choice',
    prompt: 'Posłuchaj wymowy i wskaż usłyszane słowo:',
    audioPhrase: item.it,
    translationPl: item.pl,
    options,
    correctOptionIndex,
    grammarTopic: topic,
    grammarNote: `Usłyszałeś „${item.it}” (${item.phonetic}) — „${item.pl}”. ${item.note}`,
    italianAudioText: item.it,
    phoneticHint: item.phonetic,
  };
}

function buildMatchPairs(
  id: string,
  items: ScaffoldVocabItem[],
  topic: string,
  prompt: string = 'Połącz włoskie słowa z polskim tłumaczeniem:'
): MatchPairsExercise {
  return {
    id,
    type: 'match-pairs',
    prompt,
    pairs: items.map((item, idx) => ({
      id: `${id}-p${idx}`,
      it: item.it,
      pl: item.pl,
    })),
    grammarTopic: topic,
    grammarNote: `Utrwalasz kluczowe słówka tej sekcji (${items.map((i) => i.it).join(', ')}) przed przejściem do pełnych zdań.`,
  };
}

/**
 * Generates a dedicated 8-exercise Vocabulary Warm-Up lesson for a section:
 * words first (IT->PL), pair matching, PL->IT recall, listening, and review matching.
 */
export function buildVocabWarmupNode(
  moduleId: string,
  sectionNumber: number,
  sectionTitle: string,
  items: ScaffoldVocabItem[],
  fallbackPool: ScaffoldVocabItem[]
): PathNode {
  const pool = items.length >= 4 ? items : [...items, ...fallbackPool];
  const nodeId = `${moduleId}-s${sectionNumber}-vocab`;
  const topic = `Słownictwo: ${sectionTitle}`;
  const preview = items
    .slice(0, 3)
    .map((i) => i.it)
    .join(', ');

  const firstFour = pool.slice(0, 4);
  const reviewFour =
    pool.length >= 10
      ? [pool[4], pool[5], pool[6], pool[7]]
      : pool.length >= 6
      ? [pool[2], pool[3], pool[4], pool[5]]
      : pool.slice(0, Math.min(4, pool.length));

  const exercises: Exercise[] = [
    buildItToPlMc(`${nodeId}-e1`, pool[0], pool, topic, 1),
    buildItToPlMc(`${nodeId}-e2`, pool[1], pool, topic, 2),
    buildMatchPairs(`${nodeId}-e3`, firstFour, topic),
    buildPlToItMc(`${nodeId}-e4`, pool[2], pool, topic, 3),
    buildListeningWord(`${nodeId}-e5`, pool[3], pool, topic, 4),
    buildItToPlMc(`${nodeId}-e6`, pool[4 % pool.length], pool, topic, 5),
    buildMatchPairs(
      `${nodeId}-e7`,
      reviewFour,
      topic,
      'Dopasuj kolejne słowa z tej sekcji do polskich znaczeń:'
    ),
    buildPlToItMc(`${nodeId}-e8`, pool[(pool.length > 6 ? 6 : 5) % pool.length], pool, topic, 6),
  ];

  return {
    id: nodeId,
    moduleId,
    order: 0, // Re-indexed sequentially by expandCourseWithVocabWarmups
    sectionNumber,
    sectionTitle,
    kind: 'lesson',
    title: `Słownictwo: ${sectionTitle}`,
    subtitle: `Najpierw słowa: ${preview}`,
    xpReward: 15,
    grammarFocus: `Słownictwo kluczowe: ${items.map((i) => i.it).join(', ')}`,
    exercises,
  };
}

/**
 * Generates a second calm word-practice stage ("Trening słów") so learners actively
 * recall every word from the section (PL->IT, listening, IT->PL, pair matching)
 * BEFORE encountering those words inside full sentences.
 */
export function buildVocabDrillNode(
  moduleId: string,
  sectionNumber: number,
  sectionTitle: string,
  items: ScaffoldVocabItem[],
  fallbackPool: ScaffoldVocabItem[]
): PathNode {
  const pool = items.length >= 4 ? items : [...items, ...fallbackPool];
  const nodeId = `${moduleId}-s${sectionNumber}-vocab-drill`;
  const topic = `Trening słów: ${sectionTitle}`;
  const tailPairs =
    pool.length >= 12
      ? pool.slice(6, 10)
      : [...pool].reverse().slice(0, 4);
  const closingPairs =
    pool.length >= 12
      ? [pool[7], pool[8], pool[9], pool[10], pool[11]]
      : pool.slice(0, Math.min(5, pool.length));

  const exercises: Exercise[] = [
    buildMatchPairs(
      `${nodeId}-e1`,
      tailPairs,
      topic,
      'Rozgrzewka — połącz poznane słowa z polskim znaczeniem:'
    ),
    buildPlToItMc(`${nodeId}-e2`, pool[(pool.length > 8 ? 8 : 0) % pool.length], pool, topic, 2),
    buildListeningWord(`${nodeId}-e3`, pool[(pool.length > 9 ? 9 : 1) % pool.length], pool, topic, 3),
    buildPlToItMc(`${nodeId}-e4`, pool[(pool.length > 10 ? 10 : 3) % pool.length], pool, topic, 4),
    buildListeningWord(`${nodeId}-e5`, pool[(pool.length > 11 ? 11 : 4) % pool.length], pool, topic, 5),
    buildMatchPairs(
      `${nodeId}-e6`,
      closingPairs,
      topic,
      'Pewny start — dopasuj wszystkie kluczowe pary przed zdaniami:'
    ),
  ];

  // Guarantee every word beyond index 11 is also explicitly introduced & matched
  if (pool.length > 12) {
    const extras = pool.slice(12);
    extras.forEach((item, idx) => {
      exercises.push(
        buildItToPlMc(`${nodeId}-ex${idx + 1}`, item, pool, topic, 7 + idx)
      );
    });
    const extraPairs = pool.slice(Math.max(0, pool.length - Math.min(5, Math.max(4, extras.length))));
    exercises.push(
      buildMatchPairs(
        `${nodeId}-ex-pairs`,
        extraPairs,
        topic,
        'Utrwal dodatkowe słowa z tej sekcji przed lekcjami:'
      )
    );
  }

  return {
    id: nodeId,
    moduleId,
    order: 0,
    sectionNumber,
    sectionTitle,
    kind: 'lesson',
    title: `Trening słów: ${sectionTitle}`,
    subtitle: 'Utrwalenie par PL ↔ IT i wymowy przed zdaniami',
    xpReward: 15,
    grammarFocus: `Utrwalenie słówek: ${items.map((i) => i.it).join(', ')}`,
    exercises,
  };
}

/**
 * Prepends gentle word-first intro exercises to any regular lesson that previously
 * started directly with sentence-level tasks (word-bank, fill-blank, speaking, etc.).
 */
export function scaffoldLessonExercises(
  node: PathNode,
  sectionItems: ScaffoldVocabItem[],
  fallbackPool: ScaffoldVocabItem[],
  lessonOffset: number
): PathNode {
  if (node.kind !== 'lesson' || !node.exercises || node.exercises.length === 0) {
    return node;
  }

  const firstType = node.exercises[0].type;
  const startsWithSentence = SENTENCE_FIRST_TYPES.has(firstType);
  if (!startsWithSentence) {
    return node;
  }

  const pool = sectionItems.length >= 4 ? sectionItems : [...sectionItems, ...fallbackPool];
  if (pool.length < 3) {
    return node;
  }

  const pickIdx = (lessonOffset * 2) % pool.length;
  const topic = `Rozgrzewka: ${node.title}`;
  const subset: ScaffoldVocabItem[] = [];
  for (let i = 0; i < Math.min(4, pool.length); i++) {
    subset.push(pool[(pickIdx + i) % pool.length]);
  }

  const prepended: Exercise[] = [
    buildItToPlMc(`${node.id}-vw1`, subset[0], pool, topic, lessonOffset + 1),
    buildMatchPairs(
      `${node.id}-vw2`,
      subset,
      topic,
      'Przypomnij sobie te słowa przed ułożeniem zdań:'
    ),
  ];

  return {
    ...node,
    exercises: [...prepended, ...node.exercises],
  };
}

function mergeVocabList(
  existing: VocabEntry[],
  sectionItems: ScaffoldVocabItem[]
): VocabEntry[] {
  const seen = new Set(existing.map((e) => e.it.trim().toLowerCase()));
  const additions: VocabEntry[] = [];
  for (const item of sectionItems) {
    const key = item.it.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      additions.push({ it: item.it, pl: item.pl, note: item.note });
    }
  }
  return [...existing, ...additions];
}

const PRE_SENTENCE_STOPWORDS = new Set([
  'il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'di', 'a', 'da', 'in', 'con', 'su',
  'per', 'tra', 'fra', 'e', 'o', 'ma', 'che', 'non', 'si', 'mi', 'ti', 'ci', 'vi', 'ne', 'se',
  'al', 'allo', 'alla', 'ai', 'agli', 'alle', 'del', 'dello', 'della', 'dei', 'degli', 'delle',
  'dal', 'dallo', 'dalla', 'dai', 'dagli', 'dalle', 'nel', 'nello', 'nella', 'nei', 'negli',
  'nelle', 'sul', 'sullo', 'sulla', 'sui', 'sugli', 'sulle', 'io', 'tu', 'lui', 'lei', 'noi',
  'voi', 'loro', 'ho', 'hai', 'ha', 'sono', 'sei', 'siamo', 'siete', 'piu', 'più', 'molto',
  'poco', 'bene', 'male', 'qui', 'qua', 'dove', 'come', 'quando', 'perche', 'perché', 'cosa',
  'chi', 'quale', 'quanti', 'quante', 'quanto', 'quanta', 'buono', 'bello', 'grande', 'piccolo',
  'tutto', 'tutti', 'tutta', 'tutte', 'questo', 'questa', 'questi', 'queste', 'quello', 'quella',
  'quelli', 'quelle', 'mio', 'mia', 'miei', 'mie', 'tuo', 'tua', 'tuoi', 'tue', 'suo', 'sua',
  'suoi', 'sue', 'nostro', 'nostra', 'nostri', 'nostre', 'vostro', 'vostra', 'anche', 'solo',
  'sempre', 'mai', 'gia', 'già', 'ancora', 'subito', 'oggi', 'ieri', 'domani', 'ora', 'adesso',
  'dopo', 'prima', 'poi', 'senza', 'ciao', 'buongiorno', 'buonasera', 'grazie', 'prego',
  'scusa', 'scusi', 'sto', 'stai', 'sta', 'fai', 'faccio', 'vuoi', 'voglio', 'vorrei', 'posso',
  'puoi', 'puo', 'può', 'devo', 'devi', 'deve', 'prendo', 'prendi', 'prende', 'certo', 'ecco',
]);

function tokenizeItalian(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,!?;:"()«»„”[\]{}—–-]/g, ' ')
    .replace(/(?:l|un|d|c|s|m|t|v|n|all|dell|nell|sull|dall|quell|quest)['’]/g, ' ')
    .replace(/['’]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3);
}

/**
 * Walks the entire Italian course sequentially and ensures that whenever a
 * sentence-translation exercise (word-bank, type-answer, listening-bank PL->IT)
 * uses any glossary word that has NOT yet been taught earlier in the course,
 * a compact match-pairs warm-up containing those exact words is placed right
 * before the sentence task.
 */
export function ensurePreSentenceWordMatching(modules: CourseModule[]): CourseModule[] {
  const taught = new Set<string>();
  const fallbackPool: Array<{ it: string; pl: string }> = [
    { it: 'grazie', pl: 'dziękuję' },
    { it: 'buongiorno', pl: 'dzień dobry' },
    { it: 'subito', pl: 'od razu' },
    { it: 'molto', pl: 'bardzo' },
  ];

  return modules.map((mod) => ({
    ...mod,
    nodes: mod.nodes.map((node) => {
      if (!node.exercises || node.exercises.length === 0) return node;
      const nextExercises: Exercise[] = [];

      for (const ex of node.exercises) {
        if (ex.type === 'match-pairs') {
          ex.pairs.forEach((p) => {
            tokenizeItalian(p.it).forEach((w) => taught.add(w));
          });
          nextExercises.push(ex);
          continue;
        }

        if (ex.type === 'multiple-choice') {
          if (ex.italianAudioText) tokenizeItalian(ex.italianAudioText).forEach((w) => taught.add(w));
          tokenizeItalian(ex.sourcePhrase).forEach((w) => taught.add(w));
          ex.options.forEach((o) => tokenizeItalian(o).forEach((w) => taught.add(w)));
          nextExercises.push(ex);
          continue;
        }

        if (ex.type === 'listening-choice') {
          tokenizeItalian(ex.audioPhrase).forEach((w) => taught.add(w));
          ex.options.forEach((o) => tokenizeItalian(o).forEach((w) => taught.add(w)));
          nextExercises.push(ex);
          continue;
        }

        if (ex.type === 'fill-blank') {
          if (ex.italianAudioText) tokenizeItalian(ex.italianAudioText).forEach((w) => taught.add(w));
          tokenizeItalian(`${ex.sentenceBefore} ${ex.correctAnswer} ${ex.sentenceAfter}`).forEach((w) =>
            taught.add(w)
          );
          nextExercises.push(ex);
          continue;
        }

        if (ex.type === 'word-bank' || ex.type === 'type-answer' || ex.type === 'listening-bank') {
          const isPlToIt = ex.type === 'listening-bank' || ex.direction === 'pl-to-it';
          if (isPlToIt) {
            const target = ex.type === 'type-answer' ? ex.correctAnswer : ex.correctTokens.join(' ');
            const tokens = tokenizeItalian(target);
            const missingUnique: string[] = [];
            for (const tok of tokens) {
              if (
                !PRE_SENTENCE_STOPWORDS.has(tok) &&
                !taught.has(tok) &&
                ITALIAN_PRE_SENTENCE_GLOSSARY[tok] &&
                !missingUnique.includes(tok)
              ) {
                missingUnique.push(tok);
              }
            }

            if (missingUnique.length > 0) {
              // Chunk into boards of up to 4–5 pairs so every match-pairs task stays breezy
              const chunkSize = 4;
              for (let start = 0; start < missingUnique.length; start += chunkSize) {
                const slice = missingUnique.slice(start, start + chunkSize);
                const pairItems: Array<{ id: string; it: string; pl: string }> = slice.map(
                  (word, idx) => ({
                    id: `${ex.id}-pm-${start + idx}`,
                    it: word,
                    pl: ITALIAN_PRE_SENTENCE_GLOSSARY[word],
                  })
                );

                // Pad boards smaller than 4 items with familiar anchor words
                const usedIt = new Set(pairItems.map((p) => p.it));
                for (const anchor of [...mod.vocabList, ...fallbackPool]) {
                  if (pairItems.length >= 4) break;
                  const key = anchor.it.trim().toLowerCase();
                  if (!usedIt.has(key) && key.length <= 20) {
                    usedIt.add(key);
                    pairItems.push({
                      id: `${ex.id}-pm-pad-${start}-${pairItems.length}`,
                      it: anchor.it,
                      pl: anchor.pl,
                    });
                  }
                }

                const matchEx: MatchPairsExercise = {
                  id: `${ex.id}-pre-match${start > 0 ? `-${start}` : ''}`,
                  type: 'match-pairs',
                  prompt: 'Najpierw poznaj i dopasuj nowe słowa z kolejnego zdania:',
                  pairs: pairItems,
                  grammarTopic: `Nowe słowa: ${slice.join(', ')}`,
                  grammarNote: `Zanim przetłumaczysz zdanie, połącz kluczowe wyrazy: ${slice
                    .map((w) => `„${w}” = ${ITALIAN_PRE_SENTENCE_GLOSSARY[w]}`)
                    .join(', ')}.`,
                };
                nextExercises.push(matchEx);
                slice.forEach((w) => taught.add(w));
              }
            }

            tokens.forEach((w) => taught.add(w));
            nextExercises.push(ex);
            continue;
          } else {
            tokenizeItalian(ex.sourceSentence).forEach((w) => taught.add(w));
            nextExercises.push(ex);
            continue;
          }
        }

        if (ex.type === 'speaking') {
          tokenizeItalian(ex.targetSentence).forEach((w) => taught.add(w));
        }
        nextExercises.push(ex);
      }

      return {
        ...node,
        exercises: nextExercises,
      };
    }),
  }));
}

/**
 * Expands every module with TWO dedicated section-opening vocabulary stages
 * ("Słownictwo: ..." and "Trening słów: ...") before sentences, keeping mod-1
 * node 0 (m1-n1, starting with 'caffè') intact for immediate gentle onboarding.
 * Also prepends word-first warm-ups inside any lesson that previously jumped
 * straight into full sentences, and guarantees every glossary word appearing
 * inside a PL->IT translation sentence is introduced via match-pairs first.
 */
export function expandCourseWithVocabWarmups(
  modules: CourseModule[]
): CourseModule[] {
  const expanded = modules.map((mod) => {
    const moduleBankItems: ScaffoldVocabItem[] = [];
    const sectionsSeen = new Set<number>();

    for (const node of mod.nodes) {
      const sec = node.sectionNumber ?? 1;
      if (!sectionsSeen.has(sec)) {
        sectionsSeen.add(sec);
        const items = SECTION_VOCAB_BANKS[`${mod.id}-s${sec}`];
        if (items) {
          moduleBankItems.push(...items);
        }
      }
    }

    const insertedWarmupSections = new Set<number>();
    const expandedNodes: PathNode[] = [];
    let lessonCounter = 0;

    for (const node of mod.nodes) {
      const sec = node.sectionNumber ?? 1;
      const secTitle = node.sectionTitle ?? `Sekcja ${sec}`;
      const secItems = SECTION_VOCAB_BANKS[`${mod.id}-s${sec}`] ?? [];

      // Keep mod-1 section 1 opening directly with m1-n1 ('caffè' -> 'tè' -> 'grazie' -> match-pairs)
      const skipSectionWarmup = mod.id === 'mod-1' && sec === 1;

      if (!skipSectionWarmup && !insertedWarmupSections.has(sec) && secItems.length >= 4) {
        insertedWarmupSections.add(sec);
        expandedNodes.push(
          buildVocabWarmupNode(mod.id, sec, secTitle, secItems, moduleBankItems),
          buildVocabDrillNode(mod.id, sec, secTitle, secItems, moduleBankItems)
        );
      }

      const scaffoldedNode =
        node.kind === 'lesson' && !skipSectionWarmup
          ? scaffoldLessonExercises(node, secItems, moduleBankItems, lessonCounter++)
          : node;

      expandedNodes.push(scaffoldedNode);
    }

    return {
      ...mod,
      vocabList: mergeVocabList(mod.vocabList, moduleBankItems),
      nodes: expandedNodes.map((n, index) => ({
        ...n,
        moduleId: mod.id,
        order: index + 1,
      })),
    };
  });

  return ensurePreSentenceWordMatching(expanded);
}
