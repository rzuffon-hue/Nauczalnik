import test from 'node:test';
import assert from 'node:assert/strict';
import { ITALIAN_COURSE } from '../data/italianCourse.ts';
import { SECTION_VOCAB_BANKS } from '../data/sectionVocabBanks.ts';
import { STORAGE_KEY, loadProgress, createInitialProgress } from './courseLogic.ts';

test('every section except mod-1 sec 1 opens with two dedicated vocabulary stages before sentences', () => {
  const sentenceFirstTypes = new Set([
    'word-bank',
    'fill-blank',
    'listening-bank',
    'speaking',
    'type-answer',
  ]);

  for (const mod of ITALIAN_COURSE) {
    const sections = new Map<number, typeof mod.nodes>();
    for (const node of mod.nodes) {
      const s = node.sectionNumber ?? 1;
      const list = sections.get(s) ?? [];
      list.push(node);
      sections.set(s, list);
    }

    for (const [secNum, secNodes] of sections.entries()) {
      const sorted = [...secNodes].sort((a, b) => a.order - b.order);
      if (mod.id === 'mod-1' && secNum === 1) {
        assert.equal(sorted[0].id, 'm1-n1');
        assert.equal(sorted[0].exercises?.[0]?.type, 'multiple-choice');
        continue;
      }

      const bankKey = `${mod.id}-s${secNum}`;
      assert.ok(
        SECTION_VOCAB_BANKS[bankKey] && SECTION_VOCAB_BANKS[bankKey].length >= 6,
        `Missing curated vocab bank for ${bankKey}`
      );

      // First two stages in every section must be dedicated word-learning stages
      assert.equal(
        sorted[0].id,
        `${mod.id}-s${secNum}-vocab`,
        `Expected vocab warm-up stage first in ${bankKey}`
      );
      assert.equal(
        sorted[1].id,
        `${mod.id}-s${secNum}-vocab-drill`,
        `Expected vocab drill stage second in ${bankKey}`
      );
      assert.ok(sorted[0].exercises && sorted[0].exercises.length === 8);
      assert.ok(sorted[1].exercises && sorted[1].exercises.length >= 6);

      // Both word stages must include pair matching and zero sentence-building drills
      for (const stage of [sorted[0], sorted[1]]) {
        assert.ok(
          stage.exercises!.some((e) => e.type === 'match-pairs'),
          `Expected match-pairs in ${stage.id}`
        );
        assert.ok(
          stage.exercises!.every((e) => !sentenceFirstTypes.has(e.type)),
          `Vocab stage ${stage.id} must not jump straight into sentences`
        );
      }

      // No lesson in these sections may start directly with a sentence exercise
      for (const node of sorted) {
        if (node.kind === 'lesson' && node.exercises && node.exercises.length > 0) {
          assert.equal(
            sentenceFirstTypes.has(node.exercises[0].type),
            false,
            `Lesson ${node.id} starts directly with ${node.exercises[0].type} instead of word warm-up`
          );
        }
      }
    }
  }
});

test('all 12 modules are expanded and have rich dictionaries (>= 11 vocabList entries)', () => {
  for (const mod of ITALIAN_COURSE) {
    assert.ok(
      mod.nodes.length >= 18,
      `Expected ${mod.id} to have at least 18 stages, got ${mod.nodes.length}`
    );
    assert.ok(
      mod.vocabList.length >= 15,
      `Expected ${mod.id} vocabList >= 15, got ${mod.vocabList.length}`
    );
  }
});

test('loadProgress preserves light, dark, and duo theme preferences safely', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const store = new Map<string, string>();
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
  };

  try {
    for (const theme of ['light', 'dark', 'duo', 'winter'] as const) {
      store.set(STORAGE_KEY, JSON.stringify({ ...createInitialProgress(), theme }));
      assert.equal(loadProgress().theme, theme);
    }

    store.set(STORAGE_KEY, JSON.stringify({ ...createInitialProgress(), theme: 'invalid' }));
    assert.equal(loadProgress().theme, 'winter');
  } finally {
    (globalThis as { window?: unknown }).window = originalWindow;
  }
});

test('mod-1 section 1 teaches every bar word and article before Powtórka: Włoski bar (m1-s1-n5)', () => {
  const mod1 = ITALIAN_COURSE.find((m) => m.id === 'mod-1');
  assert.ok(mod1);
  const sec1 = mod1.nodes
    .filter((n) => (n.sectionNumber ?? 1) === 1)
    .sort((a, b) => a.order - b.order);
  const bridgeIdx = sec1.findIndex((n) => n.id === 'm1-s1-vocab-bar');
  const reviewIdx = sec1.findIndex((n) => n.id === 'm1-s1-n5');
  assert.ok(bridgeIdx >= 0, 'Expected m1-s1-vocab-bar bridge lesson in Section 1');
  assert.ok(reviewIdx > bridgeIdx, 'Bridge lesson must appear before m1-s1-n5 review');

  const priorCorpus = sec1
    .slice(0, reviewIdx)
    .flatMap((n) => n.exercises ?? [])
    .map((e) => JSON.stringify(e).toLowerCase())
    .join(' ');

  for (const term of [
    'per favore',
    'senza',
    'vorrei',
    'brioche',
    'prendo',
    'bicchiere',
    'naturale',
    'frizzante',
    'una brioche',
    "l'acqua",
    'lo zucchero',
    'di niente',
  ]) {
    assert.ok(
      priorCorpus.includes(term),
      `Expected "${term}" to be introduced in Section 1 before m1-s1-n5 review`
    );
  }
});

test('mod-1 sections 2-5 vocab banks cover at least 12 core words and verbs each', () => {
  for (const sec of [2, 3, 4, 5]) {
    const key = `mod-1-s${sec}`;
    assert.ok(
      SECTION_VOCAB_BANKS[key] && SECTION_VOCAB_BANKS[key].length >= 12,
      `Expected expanded vocab bank (>= 12 items) for ${key}`
    );
  }
});

test('all 43 scaffolded sections across modules 1-12 have >= 12 bank entries and practice every single one before lessons', () => {
  for (const mod of ITALIAN_COURSE) {
    const sections = new Map<number, typeof mod.nodes>();
    for (const node of mod.nodes) {
      const s = node.sectionNumber ?? 1;
      const list = sections.get(s) ?? [];
      list.push(node);
      sections.set(s, list);
    }

    for (const [secNum, secNodes] of sections.entries()) {
      if (mod.id === 'mod-1' && secNum === 1) continue;
      const bankKey = `${mod.id}-s${secNum}`;
      const bank = SECTION_VOCAB_BANKS[bankKey];
      assert.ok(
        bank && bank.length >= 12,
        `Expected >= 12 vocab entries for ${bankKey}, got ${bank?.length ?? 0}`
      );

      const sorted = [...secNodes].sort((a, b) => a.order - b.order);
      const introCorpus = [sorted[0], sorted[1]]
        .flatMap((n) => n.exercises ?? [])
        .map((e) => JSON.stringify(e).toLowerCase())
        .join(' ');

      for (const item of bank) {
        assert.ok(
          introCorpus.includes(item.it.toLowerCase()),
          `Bank entry "${item.it}" in ${bankKey} was never practiced in vocab / vocab-drill stages`
        );
      }
    }
  }
});

test('zero fill-blank exercises across all 12 modules and 44 sections ask for an untaught answer', () => {
  const stopwords = new Set([
    'e','o','a','i','di','in','da','che','non','si','ci','vi','mi','ti','li','le','lo','la','il','un','una','uno',
    'è','sono','sei','siamo','siete','ho','hai','ha','abbiamo','avete','hanno','per','su','tra','fra','ma','se',
    'più','anche','molto','come','cosa','dove','quando','chi','perché','quale','quali','quanto','quanta','quanti',
    'quante','sì','no','al','alla','allo','all','ai','agli','alle','del','dello','della','dell','dei','degli',
    'delle','nel','nello','nella','nell','nei','negli','nelle','dal','dallo','dalla','dall','dai','dagli','dalle',
    'sul','sullo','sulla','sull','sui','sugli','sulle','col','coi','io','tu','lui','lei','noi','voi','loro',
    'questo','questa','questi','queste','quello','quella','quelli','quelle','me','te','ne','c','l','d',
  ]);
  const tokenize = (text: string) =>
    (text || '')
      .toLowerCase()
      .replace(/[\x27’`]/g, ' ')
      .replace(/[^a-zàèéìíòóùú\s]/gi, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stopwords.has(w));

  const seenWords = new Set<string>();
  const seenChunks: string[] = [];
  const missing: string[] = [];

  for (const mod of ITALIAN_COURSE) {
    const sections = new Map<number, typeof mod.nodes>();
    for (const node of mod.nodes) {
      const s = node.sectionNumber ?? 1;
      const list = sections.get(s) ?? [];
      list.push(node);
      sections.set(s, list);
    }

    for (const [secNum, secNodes] of [...sections.entries()].sort((a, b) => a[0] - b[0])) {
      const sorted = [...secNodes].sort((a, b) => a.order - b.order);
      for (const n of sorted) {
        for (const e of n.exercises ?? []) {
          if (e.type === 'fill-blank') {
            const rawAns = String(
              (e as { correctAnswer?: string }).correctAnswer ?? ''
            ).trim();
            const ansLow = rawAns.toLowerCase();
            const ansTokens = tokenize(rawAns);
            const corpus = seenChunks.join(' ');
            const exactSeen = corpus.includes(ansLow);
            const allTokensSeen =
              ansTokens.length > 0 && ansTokens.every((t) => seenWords.has(t));
            if (ansLow.length >= 2 && !exactSeen && !allTokensSeen) {
              missing.push(`${mod.id}-s${secNum}/${n.id}/${e.id}: "${rawAns}"`);
            }
          }

          const ex = e as unknown as Record<string, unknown>;
          const introParts: string[] = [];
          if (typeof ex.sourcePhrase === 'string') introParts.push(ex.sourcePhrase);
          if (typeof ex.italianAudioText === 'string') introParts.push(ex.italianAudioText);
          if (typeof ex.audioPhrase === 'string') introParts.push(ex.audioPhrase);
          if (typeof ex.sentenceBefore === 'string') introParts.push(ex.sentenceBefore);
          if (typeof ex.sentenceAfter === 'string') introParts.push(ex.sentenceAfter);
          if (typeof ex.correctAnswer === 'string') introParts.push(ex.correctAnswer);
          if (Array.isArray(ex.correctTokens)) introParts.push(ex.correctTokens.join(' '));
          if (typeof ex.targetSentence === 'string') introParts.push(ex.targetSentence);
          if (typeof ex.grammarNote === 'string') introParts.push(ex.grammarNote);
          if (Array.isArray(ex.pairs)) {
            for (const pair of ex.pairs as Array<{ it?: string }>) {
              if (pair.it) introParts.push(pair.it);
            }
          }
          const combined = introParts.join(' ').toLowerCase();
          seenChunks.push(combined);
          for (const tok of tokenize(combined)) seenWords.add(tok);
        }
      }
    }
  }

  assert.deepEqual(missing, [], `Found untaught fill-blank answers:\n${missing.join('\n')}`);
});

test('no stale module or section numbers appear in node titles, subtitles, grammarFocus, or explanations', () => {
  const staleRefs: string[] = [];

  for (const mod of ITALIAN_COURSE) {
    for (const n of mod.nodes) {
      const nodeTexts: Array<[string, string | undefined]> = [
        ['title', n.title],
        ['subtitle', n.subtitle],
        ['grammarFocus', n.grammarFocus],
      ];
      for (const e of n.exercises ?? []) {
        const ex = e as unknown as Record<string, unknown>;
        if (typeof ex.grammarTag === 'string') nodeTexts.push([`${e.id}.grammarTag`, ex.grammarTag]);
        if (typeof ex.grammarNote === 'string') nodeTexts.push([`${e.id}.grammarNote`, ex.grammarNote]);
      }

      for (const [label, raw] of nodeTexts) {
        if (!raw) continue;
        for (const m of raw.matchAll(/Moduł(?:u)?\s+(\d+)/gi)) {
          if (Number(m[1]) !== mod.number) {
            staleRefs.push(`${mod.id}/${n.id}.${label}: "${raw}" (expected Moduł ${mod.number})`);
          }
        }
        for (const m of raw.matchAll(/Sekcj[iaę]\s+(\d+)/gi)) {
          if (n.sectionNumber && Number(m[1]) !== n.sectionNumber) {
            staleRefs.push(`${mod.id}/${n.id}.${label}: "${raw}" (expected Sekcja ${n.sectionNumber})`);
          }
        }
      }
    }
  }

  assert.deepEqual(staleRefs, [], `Found stale module/section references:\n${staleRefs.join('\n')}`);
});

test('all fill-blank and pl-to-it type-answer audio texts match their full expected text', () => {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/'\s+/g, "'")
      .replace(/[.,!?;:—–\-"„”()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const mismatches: string[] = [];

  for (const mod of ITALIAN_COURSE) {
    for (const n of mod.nodes) {
      for (const e of n.exercises ?? []) {
        if (e.type === 'fill-blank') {
          const assembled = [e.sentenceBefore, e.correctAnswer, e.sentenceAfter]
            .filter(Boolean)
            .join(' ');
          if (e.italianAudioText && norm(e.italianAudioText) !== norm(assembled)) {
            mismatches.push(
              `${mod.id}/${n.id}/${e.id} (fill-blank): expected "${assembled}", got "${e.italianAudioText}"`
            );
          }
        } else if (e.type === 'type-answer' && e.direction === 'pl-to-it') {
          if (e.italianAudioText && norm(e.italianAudioText) !== norm(e.correctAnswer)) {
            mismatches.push(
              `${mod.id}/${n.id}/${e.id} (type-answer): expected "${e.correctAnswer}", got "${e.italianAudioText}"`
            );
          }
        }
      }
    }
  }

  assert.deepEqual(mismatches, [], `Found audio mismatches:\n${mismatches.join('\n')}`);
});

test('no word-bank exercise has case-insensitive overlaps between correctTokens and distractorTokens', () => {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[.,!?;:—–\-"„”()]/g, '')
      .trim();

  const overlaps: string[] = [];

  for (const mod of ITALIAN_COURSE) {
    for (const n of mod.nodes) {
      for (const e of n.exercises ?? []) {
        if (e.type !== 'word-bank') continue;
        const correctSet = new Set(e.correctTokens.map(norm));
        const dupes = e.distractorTokens.filter((t) => correctSet.has(norm(t)));
        if (dupes.length > 0) {
          overlaps.push(`${mod.id}/${n.id}/${e.id}: ${dupes.join(', ')}`);
        }
      }
    }
  }

  assert.deepEqual(overlaps, [], `Found word-bank token overlaps:\n${overlaps.join('\n')}`);
});
