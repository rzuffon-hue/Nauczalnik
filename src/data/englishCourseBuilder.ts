import {
  CourseModule,
  Exercise,
  PathNode,
  StorySegment,
  VocabEntry,
  CefrLevel,
} from '../types/course';

export interface EnVocabItem {
  en: string;
  pl: string;
  phon: string;
  emoji: string;
  note: string;
}

export interface EnSentenceItem {
  en: string;
  pl: string;
  phon: string;
  note: string;
  distractorsEn?: string[];
  distractorsPl?: string[];
}

export interface EnBlankItem {
  before: string;
  after: string;
  answer: string;
  options: [string, string, string, string];
  hintPl: string;
  phon: string;
  note: string;
}

export interface EnDialogueLine {
  speaker: string;
  en: string;
  pl: string;
  phon: string;
}

export interface EnDialogueSpec {
  title: string;
  subtitle: string;
  lines: EnDialogueLine[];
  question: {
    prompt: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  };
}

export interface EnSectionSpec {
  sectionNumber: number;
  sectionTitle: string;
  grammarFocus: string;
  vocab: EnVocabItem[];
  sentences: EnSentenceItem[];
  blanks: EnBlankItem[];
  chestTitle: string;
  dialogue?: EnDialogueSpec;
}

export interface EnModuleSpec {
  id: string;
  number: number;
  cefr: CefrLevel;
  title: string;
  description: string;
  accentColor: CourseModule['accentColor'];
  sections: EnSectionSpec[];
  hasTrophy?: boolean;
}

function tokenize(text: string): string[] {
  return text
    .trim()
    .replace(/([.,!?;:]+)$/g, '')
    .split(/\s+/)
    .filter(Boolean);
}

function rotateOptions<T>(items: T[], shift: number): T[] {
  const len = items.length;
  if (len <= 1) return items;
  const s = ((shift % len) + len) % len;
  return items.map((_, i) => items[(i + s) % len]);
}

function pickDistractors(
  pool: EnVocabItem[],
  excludeIdx: number,
  seed: number,
  count: number,
  field: 'pl' | 'en'
): string[] {
  const targetVal = pool[excludeIdx]?.[field]?.toLowerCase();
  const seen = new Set<string>(targetVal ? [targetVal] : []);
  const result: string[] = [];
  for (let i = 1; i < pool.length && result.length < count; i++) {
    const candidate = pool[(excludeIdx + i * 2 + seed) % pool.length]?.[field];
    if (!candidate) continue;
    const key = candidate.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(candidate);
    }
  }
  return result;
}

function ensureFourUnique(primary: string, extras: string[], fallbackPool: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (val: string) => {
    const clean = val.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  };
  add(primary);
  for (const e of extras) {
    if (out.length >= 4) break;
    add(e);
  }
  for (const f of fallbackPool) {
    if (out.length >= 4) break;
    add(f);
  }
  return out;
}

function defaultEnDistractors(correct: string[], pool: EnVocabItem[]): string[] {
  const used = new Set(correct.map((t) => t.toLowerCase().replace(/[.,!?;:]/g, '')));
  const extras: string[] = [];
  for (const item of pool) {
    const first = tokenize(item.en)[0];
    if (first && !used.has(first.toLowerCase())) {
      used.add(first.toLowerCase());
      extras.push(first);
    }
    if (extras.length >= 3) break;
  }
  for (const fb of ['the', 'is', 'not', 'very', 'today', 'here']) {
    if (extras.length >= 3) break;
    if (!used.has(fb)) {
      used.add(fb);
      extras.push(fb);
    }
  }
  return extras.slice(0, 3);
}

function defaultPlDistractors(correct: string[], pool: EnVocabItem[]): string[] {
  const used = new Set(correct.map((t) => t.toLowerCase().replace(/[.,!?;:]/g, '')));
  const extras: string[] = [];
  for (const item of pool) {
    const first = tokenize(item.pl.split('/')[0])[0];
    if (first && !used.has(first.toLowerCase())) {
      used.add(first.toLowerCase());
      extras.push(first);
    }
    if (extras.length >= 3) break;
  }
  for (const fb of ['nie', 'bardzo', 'dzisiaj', 'tutaj', 'jest', 'ten']) {
    if (extras.length >= 3) break;
    if (!used.has(fb)) {
      used.add(fb);
      extras.push(fb);
    }
  }
  return extras.slice(0, 3);
}

function makeMcEnToPl(
  id: string,
  item: EnVocabItem,
  pool: EnVocabItem[],
  idx: number,
  topic: string,
  seed: number
): Exercise {
  const raw = ensureFourUnique(
    item.pl,
    pickDistractors(pool, idx, seed, 3, 'pl'),
    ['tak', 'nie', 'dzisiaj', 'jutro']
  );
  const rotated = rotateOptions(raw, seed + idx);
  return {
    id,
    type: 'multiple-choice',
    prompt: `Co oznacza angielskie słowo „${item.en}”?`,
    sourcePhrase: item.en,
    visualEmoji: item.emoji,
    options: rotated,
    correctOptionIndex: rotated.indexOf(item.pl),
    grammarTopic: topic,
    grammarNote: item.note,
    italianAudioText: item.en,
    phoneticHint: item.phon,
  };
}

function makeMcPlToEn(
  id: string,
  item: EnVocabItem,
  pool: EnVocabItem[],
  idx: number,
  topic: string,
  seed: number
): Exercise {
  const raw = ensureFourUnique(
    item.en,
    pickDistractors(pool, idx, seed + 1, 3, 'en'),
    ['yes', 'no', 'today', 'tomorrow']
  );
  const rotated = rotateOptions(raw, seed + idx + 1);
  return {
    id,
    type: 'multiple-choice',
    prompt: `Jak powiesz po angielsku „${item.pl}”?`,
    sourcePhrase: item.pl,
    visualEmoji: item.emoji,
    options: rotated,
    correctOptionIndex: rotated.indexOf(item.en),
    grammarTopic: topic,
    grammarNote: item.note,
    italianAudioText: item.en,
    phoneticHint: item.phon,
  };
}

function makeMatchPairs(
  id: string,
  prompt: string,
  items: EnVocabItem[],
  topic: string,
  note: string
): Exercise {
  return {
    id,
    type: 'match-pairs',
    prompt,
    pairs: items.map((item, i) => ({
      id: `${id}-p${i + 1}`,
      it: item.en,
      pl: item.pl,
    })),
    grammarTopic: topic,
    grammarNote: note,
  };
}

function makeListeningChoice(
  id: string,
  item: EnVocabItem,
  pool: EnVocabItem[],
  idx: number,
  topic: string,
  seed: number
): Exercise {
  const raw = ensureFourUnique(
    item.pl,
    pickDistractors(pool, idx, seed + 2, 3, 'pl'),
    ['rano', 'wieczorem', 'tutaj', 'tam']
  );
  const rotated = rotateOptions(raw, seed + idx + 2);
  return {
    id,
    type: 'listening-choice',
    prompt: 'Posłuchaj nagrania i wybierz polskie znaczenie:',
    audioPhrase: item.en,
    translationPl: item.pl,
    options: rotated,
    correctOptionIndex: rotated.indexOf(item.pl),
    grammarTopic: topic,
    grammarNote: item.note,
    italianAudioText: item.en,
    phoneticHint: item.phon,
  };
}

function makeWordBank(
  id: string,
  direction: 'pl-to-it' | 'it-to-pl',
  sent: EnSentenceItem,
  pool: EnVocabItem[],
  topic: string
): Exercise {
  const correctTokens = tokenize(direction === 'pl-to-it' ? sent.en : sent.pl);
  const distractors =
    direction === 'pl-to-it'
      ? sent.distractorsEn?.length
        ? sent.distractorsEn
        : defaultEnDistractors(correctTokens, pool)
      : sent.distractorsPl?.length
      ? sent.distractorsPl
      : defaultPlDistractors(correctTokens, pool);
  return {
    id,
    type: 'word-bank',
    direction,
    prompt:
      direction === 'pl-to-it'
        ? 'Przetłumacz zdanie na angielski:'
        : 'Przetłumacz zdanie na polski:',
    sourceSentence: direction === 'pl-to-it' ? sent.pl : sent.en,
    correctTokens,
    distractorTokens: distractors.slice(0, 3),
    grammarTopic: topic,
    grammarNote: sent.note,
    italianAudioText: sent.en,
    phoneticHint: sent.phon,
  };
}

function makeListeningBank(
  id: string,
  sent: EnSentenceItem,
  pool: EnVocabItem[],
  topic: string
): Exercise {
  const correctTokens = tokenize(sent.en);
  const distractors = sent.distractorsEn?.length
    ? sent.distractorsEn
    : defaultEnDistractors(correctTokens, pool);
  return {
    id,
    type: 'listening-bank',
    prompt: 'Posłuchaj zdania i ułóż je z kafelków:',
    audioSentence: sent.en,
    translationPl: sent.pl,
    correctTokens,
    distractorTokens: distractors.slice(0, 3),
    grammarTopic: topic,
    grammarNote: sent.note,
    italianAudioText: sent.en,
    phoneticHint: sent.phon,
  };
}

function makeFillBlank(id: string, item: EnBlankItem, topic: string): Exercise {
  const fullSentence = `${item.before ? `${item.before} ` : ''}${item.answer}${
    item.after ? ` ${item.after}` : ''
  }`
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
  return {
    id,
    type: 'fill-blank',
    prompt: 'Uzupełnij lukę poprawną formą angielską:',
    sentenceBefore: item.before,
    sentenceAfter: item.after,
    translationHint: item.hintPl,
    options: [...item.options],
    correctAnswer: item.answer,
    grammarTopic: topic,
    grammarNote: item.note,
    italianAudioText: fullSentence,
    phoneticHint: item.phon,
  };
}

function makeSpeaking(id: string, sent: EnSentenceItem, topic: string): Exercise {
  return {
    id,
    type: 'speaking',
    prompt: 'Powiedz to zdanie na głos po angielsku:',
    targetSentence: sent.en,
    translationPl: sent.pl,
    phoneticHint: sent.phon,
    grammarTopic: topic,
    grammarNote: sent.note,
    italianAudioText: sent.en,
  };
}

export function buildEnglishModule(spec: EnModuleSpec): CourseModule {
  const allModuleVocabItems: EnVocabItem[] = [];
  const seenVocab = new Set<string>();
  for (const sec of spec.sections) {
    for (const v of sec.vocab) {
      const k = v.en.toLowerCase();
      if (!seenVocab.has(k)) {
        seenVocab.add(k);
        allModuleVocabItems.push(v);
      }
    }
  }

  const vocabList: VocabEntry[] = allModuleVocabItems.map((v) => ({
    it: v.en,
    pl: v.pl,
    note: v.phon,
  }));

  const nodes: PathNode[] = [];
  let order = 1;

  for (let sIdx = 0; sIdx < spec.sections.length; sIdx++) {
    const sec = spec.sections[sIdx];
    const pool = sec.vocab.length >= 4 ? sec.vocab : allModuleVocabItems;
    const prefix = `en-m${spec.number}-s${sec.sectionNumber}`;
    const half = Math.ceil(sec.vocab.length / 2);
    const groupA = sec.vocab.slice(0, Math.max(4, Math.min(6, half)));
    const groupB = sec.vocab.slice(groupA.length);
    const safeGroupB = groupB.length >= 4 ? groupB : sec.vocab.slice(-Math.min(5, sec.vocab.length));
    const seed = spec.number * 7 + sec.sectionNumber * 3;

    // 1. Vocabulary introduction lesson (always teaches words first + match-pairs!)
    const vocabExercises: Exercise[] = [];
    groupA.slice(0, 3).forEach((v, i) => {
      vocabExercises.push(makeMcEnToPl(`${prefix}-v-e${vocabExercises.length + 1}`, v, pool, i, sec.grammarFocus, seed));
    });
    vocabExercises.push(
      makeMatchPairs(
        `${prefix}-v-e${vocabExercises.length + 1}`,
        `Połącz poznane słowa z polskim znaczeniem (${sec.sectionTitle}):`,
        groupA.slice(0, 5),
        sec.grammarFocus,
        `Utrwal kluczowe słowa z działu „${sec.sectionTitle}”, zanim przejdziesz do budowania zdań.`
      )
    );
    groupA.slice(0, 2).forEach((v, i) => {
      vocabExercises.push(makeListeningChoice(`${prefix}-v-e${vocabExercises.length + 1}`, v, pool, i, sec.grammarFocus, seed + 1));
    });
    if (groupA[3]) {
      vocabExercises.push(makeMcPlToEn(`${prefix}-v-e${vocabExercises.length + 1}`, groupA[3], pool, 3, sec.grammarFocus, seed + 2));
    }

    nodes.push({
      id: `${prefix}-vocab`,
      moduleId: spec.id,
      order: order++,
      sectionNumber: sec.sectionNumber,
      sectionTitle: sec.sectionTitle,
      kind: 'lesson',
      title: `Słownictwo: ${sec.sectionTitle}`,
      subtitle: 'Nowe wyrazy, wymowa, dopasowywanie par i pierwsze rozumienie ze słuchu',
      xpReward: 15,
      grammarFocus: sec.grammarFocus,
      exercises: vocabExercises,
    });

    // 2. Second vocab / training lesson (teaches remaining section words before sentences)
    const trainExercises: Exercise[] = [];
    safeGroupB.slice(0, 3).forEach((v, i) => {
      trainExercises.push(makeMcEnToPl(`${prefix}-t-e${trainExercises.length + 1}`, v, pool, i + half, sec.grammarFocus, seed + 3));
    });
    trainExercises.push(
      makeMatchPairs(
        `${prefix}-t-e${trainExercises.length + 1}`,
        'Dopasuj kolejne słowa z tej sekcji:',
        safeGroupB.slice(0, 5),
        sec.grammarFocus,
        `To zestaw słów potrzebnych w kolejnych zdaniach z tematu „${sec.sectionTitle}”.`
      )
    );
    safeGroupB.slice(0, 2).forEach((v, i) => {
      trainExercises.push(makeMcPlToEn(`${prefix}-t-e${trainExercises.length + 1}`, v, pool, i + half, sec.grammarFocus, seed + 4));
    });
    if (sec.blanks[0]) {
      trainExercises.push(makeFillBlank(`${prefix}-t-e${trainExercises.length + 1}`, sec.blanks[0], sec.grammarFocus));
    }

    nodes.push({
      id: `${prefix}-train`,
      moduleId: spec.id,
      order: order++,
      sectionNumber: sec.sectionNumber,
      sectionTitle: sec.sectionTitle,
      kind: 'lesson',
      title: `Trening słów: ${sec.sectionTitle}`,
      subtitle: 'Szybsze kojarzenie, tłumaczenia w obie strony i pierwsza luka gramatyczna',
      xpReward: 15,
      grammarFocus: sec.grammarFocus,
      exercises: trainExercises,
    });

    // 3. Sentence building & grammar lesson (EN→PL + PL→EN + blanks)
    const coreExercises: Exercise[] = [];
    coreExercises.push(
      makeMatchPairs(
        `${prefix}-c-e${coreExercises.length + 1}`,
        'Rozgrzewka przed zdaniami — połącz słowa:',
        sec.vocab.slice(0, Math.min(5, sec.vocab.length)),
        sec.grammarFocus,
        'Przypomnienie znaczenia wyrazów przed tłumaczeniem całych zdań.'
      )
    );
    if (sec.sentences[0]) {
      coreExercises.push(makeWordBank(`${prefix}-c-e${coreExercises.length + 1}`, 'it-to-pl', sec.sentences[0], pool, sec.grammarFocus));
      coreExercises.push(makeWordBank(`${prefix}-c-e${coreExercises.length + 1}`, 'pl-to-it', sec.sentences[0], pool, sec.grammarFocus));
    }
    if (sec.blanks[1]) {
      coreExercises.push(makeFillBlank(`${prefix}-c-e${coreExercises.length + 1}`, sec.blanks[1], sec.grammarFocus));
    }
    if (sec.sentences[1]) {
      coreExercises.push(makeWordBank(`${prefix}-c-e${coreExercises.length + 1}`, 'pl-to-it', sec.sentences[1], pool, sec.grammarFocus));
      coreExercises.push(makeSpeaking(`${prefix}-c-e${coreExercises.length + 1}`, sec.sentences[1], sec.grammarFocus));
    }

    nodes.push({
      id: `${prefix}-core`,
      moduleId: spec.id,
      order: order++,
      sectionNumber: sec.sectionNumber,
      sectionTitle: sec.sectionTitle,
      kind: 'lesson',
      title: `${sec.sectionTitle}: zdania`,
      subtitle: 'Układanie zdań z kafelków, uzupełnianie luk i ćwiczenie mówienia',
      xpReward: 18,
      grammarFocus: sec.grammarFocus,
      exercises: coreExercises,
    });

    // 4. Listening & practice lesson
    const audioExercises: Exercise[] = [];
    if (sec.sentences[2]) {
      audioExercises.push(makeListeningBank(`${prefix}-a-e${audioExercises.length + 1}`, sec.sentences[2], pool, sec.grammarFocus));
      audioExercises.push(makeWordBank(`${prefix}-a-e${audioExercises.length + 1}`, 'pl-to-it', sec.sentences[2], pool, sec.grammarFocus));
    } else if (sec.sentences[0]) {
      audioExercises.push(makeListeningBank(`${prefix}-a-e${audioExercises.length + 1}`, sec.sentences[0], pool, sec.grammarFocus));
    }
    if (sec.blanks[2]) {
      audioExercises.push(makeFillBlank(`${prefix}-a-e${audioExercises.length + 1}`, sec.blanks[2], sec.grammarFocus));
    } else if (sec.blanks[0]) {
      audioExercises.push(makeFillBlank(`${prefix}-a-e${audioExercises.length + 1}`, sec.blanks[0], sec.grammarFocus));
    }
    if (sec.sentences[3]) {
      audioExercises.push(makeWordBank(`${prefix}-a-e${audioExercises.length + 1}`, 'it-to-pl', sec.sentences[3], pool, sec.grammarFocus));
      audioExercises.push(makeSpeaking(`${prefix}-a-e${audioExercises.length + 1}`, sec.sentences[3], sec.grammarFocus));
    } else if (sec.vocab[2]) {
      audioExercises.push(makeListeningChoice(`${prefix}-a-e${audioExercises.length + 1}`, sec.vocab[2], pool, 2, sec.grammarFocus, seed + 5));
    }
    if (sec.vocab[1]) {
      audioExercises.push(makeListeningChoice(`${prefix}-a-e${audioExercises.length + 1}`, sec.vocab[1], pool, 1, sec.grammarFocus, seed + 6));
    }

    nodes.push({
      id: `${prefix}-audio`,
      moduleId: spec.id,
      order: order++,
      sectionNumber: sec.sectionNumber,
      sectionTitle: sec.sectionTitle,
      kind: 'lesson',
      title: `Słuch i mówienie: ${sec.sectionTitle}`,
      subtitle: 'Rozumienie ze słuchu, płynne zdania i wymowa na głos',
      xpReward: 18,
      grammarFocus: sec.grammarFocus,
      exercises: audioExercises,
    });

    // 5. Reward chest node
    nodes.push({
      id: `${prefix}-chest`,
      moduleId: spec.id,
      order: order++,
      sectionNumber: sec.sectionNumber,
      sectionTitle: sec.sectionTitle,
      kind: 'chest',
      title: sec.chestTitle,
      subtitle: 'Otwórz skrzynkę z bonusem XP po ukończeniu lekcji',
      xpReward: 20,
      grammarFocus: sec.grammarFocus,
    });

    // 6. Optional dialogue story node
    if (sec.dialogue) {
      const segments: StorySegment[] = sec.dialogue.lines.map((line, i) => ({
        id: `${prefix}-story-seg${i + 1}`,
        speaker: line.speaker,
        italian: line.en,
        polish: line.pl,
        phonetic: line.phon,
        question:
          i === sec.dialogue!.lines.length - 1
            ? {
                prompt: sec.dialogue!.question.prompt,
                options: [...sec.dialogue!.question.options],
                correctIndex: sec.dialogue!.question.correctIndex,
                explanation: sec.dialogue!.question.explanation,
              }
            : undefined,
      }));
      nodes.push({
        id: `${prefix}-story`,
        moduleId: spec.id,
        order: order++,
        sectionNumber: sec.sectionNumber,
        sectionTitle: sec.sectionTitle,
        kind: 'story',
        title: `Dialog: ${sec.dialogue.title}`,
        subtitle: sec.dialogue.subtitle,
        xpReward: 22,
        grammarFocus: sec.grammarFocus,
        storySegments: segments,
      });
    }

    // 7. Section Review node (or final trophy node on last module's last section)
    const isFinalTrophy = Boolean(spec.hasTrophy && sIdx === spec.sections.length - 1);
    const reviewExercises: Exercise[] = [];
    reviewExercises.push(
      makeMatchPairs(
        `${prefix}-r-e1`,
        `Powtórka par — ${sec.sectionTitle}:`,
        sec.vocab.slice(0, Math.min(5, sec.vocab.length)),
        sec.grammarFocus,
        `Końcowe utrwalenie słownictwa z sekcji „${sec.sectionTitle}”.`
      )
    );
    if (sec.vocab[0]) {
      reviewExercises.push(makeMcEnToPl(`${prefix}-r-e2`, sec.vocab[0], pool, 0, sec.grammarFocus, seed + 8));
    }
    if (sec.blanks[sec.blanks.length - 1]) {
      reviewExercises.push(makeFillBlank(`${prefix}-r-e3`, sec.blanks[sec.blanks.length - 1], sec.grammarFocus));
    }
    if (sec.sentences[0]) {
      reviewExercises.push(makeWordBank(`${prefix}-r-e4`, 'pl-to-it', sec.sentences[0], pool, sec.grammarFocus));
    }
    if (sec.sentences[sec.sentences.length - 1]) {
      reviewExercises.push(
        makeListeningBank(`${prefix}-r-e5`, sec.sentences[sec.sentences.length - 1], pool, sec.grammarFocus)
      );
    }
    if (sec.vocab[sec.vocab.length - 1]) {
      reviewExercises.push(
        makeMcPlToEn(`${prefix}-r-e6`, sec.vocab[sec.vocab.length - 1], pool, sec.vocab.length - 1, sec.grammarFocus, seed + 9)
      );
    }

    nodes.push({
      id: `${prefix}-${isFinalTrophy ? 'trophy' : 'review'}`,
      moduleId: spec.id,
      order: order++,
      sectionNumber: sec.sectionNumber,
      sectionTitle: sec.sectionTitle,
      kind: isFinalTrophy ? 'trophy' : 'review',
      title: isFinalTrophy
        ? `Trofeum Modułu ${spec.number}`
        : `Powtórka: ${sec.sectionTitle}`,
      subtitle: isFinalTrophy
        ? 'Wielki finał całego kursu języka angielskiego!'
        : 'Szybkie sprawdzenie słów, gramatyki i słuchu z całej sekcji',
      xpReward: isFinalTrophy ? 40 : 25,
      grammarFocus: sec.grammarFocus,
      exercises: reviewExercises,
    });
  }

  return {
    id: spec.id,
    number: spec.number,
    cefr: spec.cefr,
    title: spec.title,
    description: spec.description,
    accentColor: spec.accentColor,
    vocabList,
    nodes,
  };
}
