import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HEART_REGEN_MS,
  LEGENDARY_MAX_MISTAKES,
  applyHeartRegeneration,
  applyLegendaryCompletion,
  applyLessonCompletion,
  applySectionJumpCompletion,
  buildLegendaryExercises,
  buildListeningPracticeExercises,
  buildMatchPairsForModule,
  buildShuffledMatchColumn,
  buildShuffledTokens,
  buildSpeakingPracticeExercises,
  buildSrsReviewQueue,
  calculateAccuracy,
  calculateCourseScore,
  calculateLessonXp,
  checkExerciseAnswer,
  claimChestReward,
  claimDailyQuestReward,
  clearMistake,
  computeDailyQuests,
  convertWordBankToTypeAnswer,
  createInitialProgress,
  deductHeart,
  earnHeart,
  evaluateSpokenPhrase,
  evaluateTypedAnswer,
  extractLearnedVocabulary,
  formatCourseScorePl,
  formatNextIntervalPl,
  getHeartRecoveryExercises,
  getJumpTestExercisesForSection,
  getLeagueStatus,
  getMistakeExercises,
  getModuleProgress,
  getMsUntilNextHeart,
  getNodeStatus,
  getVocabReviewStatus,
  isNodeLegendary,
  normalizeItalianSpeech,
  rateVocabSrsItem,
  recordMistake,
  recordStudySeconds,
} from './courseLogic';
import { ITALIAN_COURSE } from '../data/italianCourse';
import {
  playCelebrationSound,
  playCheckPressSound,
  playClickSound,
  playCorrectSound,
  playLessonStartSound,
  playTilePopSound,
  playTileRemoveSound,
  playWrongSound,
} from './soundEffects';

test('initial progress starts with 0 streak, 0 xp, 0 dailyXp, 5 hearts, and empty quests', () => {
  const initial = createInitialProgress();
  assert.equal(initial.streak, 0);
  assert.equal(initial.xp, 0);
  assert.equal(initial.dailyXp, 0);
  assert.equal(initial.lastLessonDate, null);
  assert.equal(initial.hearts, 5);
  assert.equal(initial.maxHearts, 5);
  assert.equal(initial.soundEnabled, true);
  assert.equal(initial.dailyLessonsCompleted, 0);
  assert.equal(initial.dailyStudySeconds, 0);
  assert.equal(initial.dailyPerfectLessons, 0);
  assert.deepEqual(initial.claimedDailyQuestIds, []);
  assert.deepEqual(initial.vocabSrs, {});
});

test('course covers strict CEFR Intro through B2 progression across 12 modules (3-5 sections each, 44 sections, 286 stages), stories, and unique IDs', () => {
  assert.equal(ITALIAN_COURSE.length, 12);

  const expectedCefrOrder = [
    'CEFR Intro',
    'CEFR Intro',
    'CEFR A1',
    'CEFR A1',
    'CEFR A1',
    'CEFR A2',
    'CEFR A2',
    'CEFR B1',
    'CEFR B1',
    'CEFR B1',
    'CEFR B2',
    'CEFR B2',
  ];
  assert.deepEqual(
    ITALIAN_COURSE.map((m) => m.cefr),
    expectedCefrOrder
  );

  ITALIAN_COURSE.forEach((mod, i) => {
    assert.equal(mod.id, `mod-${i + 1}`);
    assert.equal(mod.number, i + 1);
  });

  // Moduł 1 (39 stages: sec 1 with vocab/articles bridge + 4×2 vocab stages) & Moduł 2 (40 stages: 5×2 vocab stages)
  assert.equal(ITALIAN_COURSE[0].nodes.length, 39);
  assert.equal(ITALIAN_COURSE[1].nodes.length, 40);
  for (const idx of [0, 1]) {
    const mod = ITALIAN_COURSE[idx];
    const modSections = new Set(
      mod.nodes.map((n) => n.sectionNumber).filter((s): s is number => typeof s === 'number')
    );
    assert.deepEqual(Array.from(modSections).sort((a, b) => a - b), [1, 2, 3, 4, 5]);
    for (let sec = 1; sec <= 5; sec++) {
      const expectedPerSec = idx === 0 && sec === 1 ? 7 : 8;
      assert.equal(mod.nodes.filter((n) => n.sectionNumber === sec).length, expectedPerSec);
    }
  }

  let totalNodes = 0;
  let totalSections = 0;
  const seenNodeIds = new Set<string>();
  const seenExerciseIds = new Set<string>();

  for (const mod of ITALIAN_COURSE) {
    assert.ok(mod.vocabList.length >= 5, `Expected vocabList in ${mod.id}`);
    assert.ok(
      mod.nodes.some((n) => n.kind === 'story'),
      `Expected interactive story node in ${mod.id}`
    );

    const modSections = new Set<number>();
    const sorted = [...mod.nodes].sort((a, b) => a.order - b.order);
    sorted.forEach((node, index) => {
      totalNodes += 1;
      assert.equal(node.order, index + 1, `Expected sequential order in ${mod.id} (${node.id})`);
      assert.equal(typeof node.sectionNumber, 'number', `Missing sectionNumber in ${node.id}`);
      assert.ok(node.sectionTitle && node.sectionTitle.trim().length > 0, `Missing sectionTitle in ${node.id}`);
      modSections.add(node.sectionNumber!);

      assert.equal(seenNodeIds.has(node.id), false, `Duplicate node ID: ${node.id}`);
      seenNodeIds.add(node.id);

      if (node.kind === 'story') {
        assert.ok(node.storySegments && node.storySegments.length >= 4, `Story too short in ${node.id}`);
        const questionSegments = node.storySegments.filter((seg) => Boolean(seg.question));
        assert.ok(questionSegments.length >= 1, `Expected comprehension question in ${node.id}`);
        for (const seg of questionSegments) {
          assert.ok(
            seg.question!.options[seg.question!.correctIndex] !== undefined,
            `Invalid story question option index in ${node.id} (${seg.id})`
          );
        }
      } else if (node.kind !== 'chest') {
        assert.ok(node.exercises && node.exercises.length >= 3, `Expected >= 3 exercises in ${node.id}`);
        for (const ex of node.exercises) {
          assert.equal(seenExerciseIds.has(ex.id), false, `Duplicate exercise ID: ${ex.id}`);
          seenExerciseIds.add(ex.id);

          if (ex.type === 'multiple-choice' || ex.type === 'listening-choice') {
            assert.ok(
              ex.options[ex.correctOptionIndex] !== undefined,
              `Invalid choice index in ${ex.id}`
            );
          } else if (ex.type === 'word-bank' || ex.type === 'listening-bank') {
            assert.ok(ex.correctTokens.length >= 2, `Too few word-bank tokens in ${ex.id}`);
          } else if (ex.type === 'fill-blank') {
            assert.ok(
              ex.options.includes(ex.correctAnswer),
              `Fill-blank options missing correctAnswer in ${ex.id}`
            );
          } else if (ex.type === 'match-pairs') {
            assert.ok(ex.pairs.length >= 3, `Too few match pairs in ${ex.id}`);
          } else if (ex.type === 'speaking') {
            assert.ok(ex.targetSentence.trim().length > 0, `Empty targetSentence in ${ex.id}`);
          } else if (ex.type === 'type-answer') {
            assert.ok(ex.correctAnswer.trim().length > 0, `Empty correctAnswer in ${ex.id}`);
          }
        }
      }
    });

    assert.ok(
      modSections.size >= 3 && modSections.size <= 6,
      `Expected 3-6 sections in ${mod.id}, got ${modSections.size}`
    );
    totalSections += modSections.size;
  }

  assert.equal(totalNodes, 287);
  assert.equal(totalSections, 44);
});

test('checkExerciseAnswer validates word-bank, multiple-choice, fill-blank, and match-pairs', () => {
  const mod1 = ITALIAN_COURSE[0];
  const lesson1 = mod1.nodes[0];
  assert.ok(lesson1.exercises && lesson1.exercises.length >= 5);

  // Beginner onboarding check: first tasks introduce single words and pair matching before full phrases
  const firstEx = lesson1.exercises[0];
  assert.equal(firstEx.type, 'multiple-choice');
  assert.equal(firstEx.sourcePhrase, 'caffè');

  const mcExercise = lesson1.exercises.find((e) => e.type === 'multiple-choice')!;
  const mcGood = checkExerciseAnswer(mcExercise, {
    selectedOptionIndex: mcExercise.correctOptionIndex,
  });
  assert.equal(mcGood.isCorrect, true);

  const mcBad = checkExerciseAnswer(mcExercise, {
    selectedOptionIndex: (mcExercise.correctOptionIndex + 1) % mcExercise.options.length,
  });
  assert.equal(mcBad.isCorrect, false);

  const mpExercise = lesson1.exercises.find((e) => e.type === 'match-pairs')!;
  assert.ok(mpExercise, 'Lesson 1 should include an interactive match-pairs task');
  const mpGood = checkExerciseAnswer(mpExercise, {
    matchedPairIds: mpExercise.pairs.map((p) => p.id),
  });
  assert.equal(mpGood.isCorrect, true);

  const mpPartial = checkExerciseAnswer(mpExercise, {
    matchedPairIds: mpExercise.pairs.slice(0, 1).map((p) => p.id),
  });
  assert.equal(mpPartial.isCorrect, false);

  const shuffledLeft = buildShuffledMatchColumn(mpExercise.pairs, 'it', mpExercise.id);
  const shuffledRight = buildShuffledMatchColumn(mpExercise.pairs, 'pl', mpExercise.id);
  assert.equal(shuffledLeft.length, mpExercise.pairs.length);
  assert.equal(shuffledRight.length, mpExercise.pairs.length);

  const wbExercise = lesson1.exercises.find((e) => e.type === 'word-bank')!;
  const wbGood = checkExerciseAnswer(wbExercise, {
    selectedTokens: wbExercise.correctTokens,
  });
  assert.equal(wbGood.isCorrect, true);

  const wbBad = checkExerciseAnswer(wbExercise, {
    selectedTokens: [...wbExercise.correctTokens].reverse(),
  });
  assert.equal(wbBad.isCorrect, false);

  const fbExercise = lesson1.exercises.find((e) => e.type === 'fill-blank')!;
  const fbGood = checkExerciseAnswer(fbExercise, {
    selectedFillOption: fbExercise.correctAnswer,
  });
  assert.equal(fbGood.isCorrect, true);

  const lcExercise = lesson1.exercises.find((e) => e.type === 'listening-choice')!;
  assert.ok(lcExercise, 'Lesson 1 should include a listening-choice task');
  const lcGood = checkExerciseAnswer(lcExercise, {
    selectedOptionIndex: lcExercise.correctOptionIndex,
  });
  assert.equal(lcGood.isCorrect, true);

  const lesson2 = mod1.nodes[1];
  const lbExercise = lesson2.exercises!.find((e) => e.type === 'listening-bank')!;
  assert.ok(lbExercise, 'Lesson 2 should include a listening-bank task');
  const lbGood = checkExerciseAnswer(lbExercise, {
    selectedTokens: lbExercise.correctTokens,
  });
  assert.equal(lbGood.isCorrect, true);
  const lbBad = checkExerciseAnswer(lbExercise, {
    selectedTokens: [...lbExercise.correctTokens].reverse(),
  });
  assert.equal(lbBad.isCorrect, false);
});

test('buildListeningPracticeExercises creates 5 valid listening challenges for every module', () => {
  for (const mod of ITALIAN_COURSE) {
    const drills = buildListeningPracticeExercises(mod, 5);
    assert.equal(drills.length, 5, `Expected 5 listening drills for ${mod.id}`);
    for (const ex of drills) {
      assert.ok(
        ex.type === 'listening-choice' || ex.type === 'listening-bank',
        `Unexpected type ${ex.type} in listening practice`
      );
      if (ex.type === 'listening-choice') {
        assert.ok(ex.options[ex.correctOptionIndex] !== undefined);
      } else {
        assert.ok(ex.correctTokens.length >= 2);
      }
    }
  }
});

test('evaluateSpokenPhrase and buildSpeakingPracticeExercises handle accents, apostrophes, partial matches, and all modules', () => {
  assert.equal(normalizeItalianSpeech("Un caffè, per favore!"), 'un caffe per favore');
  assert.equal(normalizeItalianSpeech("L'acqua è buona."), 'l acqua e buona');

  const exact = evaluateSpokenPhrase('Un caffè, per favore!', ['un caffe per favore']);
  assert.equal(exact.isCorrect, true);
  assert.equal(exact.scorePercent, 100);
  assert.deepEqual(exact.matchedWordIndices, [0, 1, 2, 3]);

  // Apostrophe splitting & picking best alternative among ASR candidates
  const apostropheAlt = evaluateSpokenPhrase("Vorrei dell'acqua", [
    'vorrei acqua',
    "vorrei dell'acqua",
  ]);
  assert.equal(apostropheAlt.isCorrect, true);
  assert.equal(apostropheAlt.bestTranscript, "vorrei dell'acqua");

  // >= 75% word match threshold (3 of 4 words = 75%)
  const threeOfFour = evaluateSpokenPhrase('Un caffè per favore', ['un caffe favore']);
  assert.equal(threeOfFour.isCorrect, true);
  assert.equal(threeOfFour.scorePercent, 75);

  const tooLow = evaluateSpokenPhrase('Un caffè per favore', ['ciao grazie']);
  assert.equal(tooLow.isCorrect, false);

  const mod1 = ITALIAN_COURSE[0];
  const speakingEx = mod1.nodes[0].exercises!.find((e) => e.type === 'speaking')!;
  assert.ok(speakingEx, 'Lesson 1 should include a native speaking task');
  assert.equal(
    checkExerciseAnswer(speakingEx, { spokenTranscripts: [speakingEx.targetSentence] }).isCorrect,
    true
  );

  for (const mod of ITALIAN_COURSE) {
    const drills = buildSpeakingPracticeExercises(mod, 5);
    assert.equal(drills.length, 5, `Expected 5 speaking drills for ${mod.id}`);
    for (const ex of drills) {
      assert.equal(ex.type, 'speaking');
      if (ex.type === 'speaking') {
        assert.ok(ex.targetSentence.trim().length > 0);
      }
    }
  }
});

test('evaluateTypedAnswer, checkExerciseAnswer(type-answer), and Legendary level progression work accurately', () => {
  // Exact match
  const exact = evaluateTypedAnswer('Un caffè, per favore.', [], 'Un caffè, per favore');
  assert.equal(exact.isCorrect, true);
  assert.equal(exact.exactAccentMatch, true);
  assert.equal(exact.hasMinorTypo, false);

  // Missing accent accepted with gentle hint
  const noAccent = evaluateTypedAnswer('Un tè caldo', [], 'un te caldo');
  assert.equal(noAccent.isCorrect, true);
  assert.equal(noAccent.exactAccentMatch, false);
  assert.equal(noAccent.hasMinorTypo, false);

  // Single minor typo accepted
  const minorTypo = evaluateTypedAnswer('Acqua, per favore', [], 'Acqua per favre');
  assert.equal(minorTypo.isCorrect, true);
  assert.equal(minorTypo.hasMinorTypo, true);

  // Unrelated / too wrong answer rejected
  const wrong = evaluateTypedAnswer('Acqua, per favore', [], 'ciao buonasera');
  assert.equal(wrong.isCorrect, false);

  // Check native type-answer exercise in Lesson 2
  const mod1 = ITALIAN_COURSE[0];
  const lesson2 = mod1.nodes[1];
  const nativeTypeEx = lesson2.exercises!.find((e) => e.type === 'type-answer');
  assert.ok(nativeTypeEx, 'Expected native type-answer exercise in Moduł 1 node 2');
  assert.equal(
    checkExerciseAnswer(nativeTypeEx, { typedAnswer: nativeTypeEx.correctAnswer }).isCorrect,
    true
  );

  // Full Legendary conversion: multiple-choice, fill-blank, match-pairs, listening-bank, and word-bank -> type-answer
  const lesson1 = mod1.nodes[0];
  const wbEx = lesson1.exercises!.find((e) => e.type === 'word-bank')!;
  const converted = convertWordBankToTypeAnswer(wbEx);
  assert.equal(converted.type, 'type-answer');
  assert.equal(converted.correctAnswer, wbEx.correctTokens.join(' '));

  const legendaryExercises = buildLegendaryExercises(lesson1);
  assert.equal(legendaryExercises.length, lesson1.exercises!.length);
  assert.equal(legendaryExercises[0].type, 'type-answer');
  if (legendaryExercises[0].type === 'type-answer') {
    assert.equal(legendaryExercises[0].sourceSentence, 'kawa');
    assert.equal(legendaryExercises[0].correctAnswer, 'caffè');
  }
  assert.ok(
    legendaryExercises.filter((e) => e.type === 'type-answer').length >= 6,
    'Expected at least 6 typed challenges in Legendary Lesson 1'
  );
  assert.equal(legendaryExercises.some((e) => e.type === 'word-bank'), false);
  assert.equal(legendaryExercises.some((e) => e.type === 'fill-blank'), false);
  assert.equal(legendaryExercises.some((e) => e.type === 'match-pairs'), false);
  assert.equal(legendaryExercises.some((e) => e.type === 'listening-bank'), false);

  // Verify every node across all 6 modules upgrades cleanly to Legendary exercises
  for (const mod of ITALIAN_COURSE) {
    for (const node of mod.nodes) {
      if (node.kind === 'chest' || node.kind === 'story') continue;
      const leg = buildLegendaryExercises(node);
      assert.equal(leg.length, node.exercises!.length, `Length mismatch in ${node.id}`);
      assert.ok(
        leg.some((e) => e.type === 'type-answer'),
        `Expected at least one type-answer challenge in Legendary ${node.id}`
      );
      for (const ex of leg) {
        if (ex.type === 'type-answer') {
          assert.ok(ex.correctAnswer.trim().length > 0, `Empty correctAnswer in ${ex.id}`);
          assert.ok(ex.sourceSentence.trim().length > 0, `Empty sourceSentence in ${ex.id}`);
        }
      }
    }
  }

  assert.equal(LEGENDARY_MAX_MISTAKES, 3);
  let progress = createInitialProgress();
  assert.deepEqual(progress.legendaryNodeIds, []);
  assert.equal(isNodeLegendary('m1-n1', progress), false);

  progress = applyLessonCompletion(progress, 'm1-n1', 20, 100, new Date('2026-12-13T10:00:00Z'));
  progress = applyLegendaryCompletion(progress, 'm1-n1', 40, 100, new Date('2026-12-13T11:00:00Z'));
  assert.equal(isNodeLegendary('m1-n1', progress), true);
  assert.equal(progress.xp, 60);
  // Idempotent duplicate legendary completion still awards practice XP without duplicating ID
  progress = applyLegendaryCompletion(progress, 'm1-n1', 40, 90, new Date('2026-12-13T11:05:00Z'));
  assert.equal(progress.legendaryNodeIds.length, 1);
  assert.equal(progress.xp, 100);
});

test('calculateAccuracy and calculateLessonXp reward accuracy tiers', () => {
  assert.equal(calculateAccuracy(5, 5), 100);
  assert.equal(calculateAccuracy(4, 5), 80);
  assert.equal(calculateAccuracy(2, 5), 40);

  assert.equal(calculateLessonXp(15, 100), 20);
  assert.equal(calculateLessonXp(15, 80), 17);
  assert.equal(calculateLessonXp(15, 60), 15);
});

test('getNodeStatus unlocks sequentially and tracks module progress', () => {
  const mod1 = ITALIAN_COURSE[0];
  let progress = createInitialProgress();

  assert.equal(getNodeStatus(mod1.nodes[0], mod1.nodes, progress), 'current');
  assert.equal(getNodeStatus(mod1.nodes[1], mod1.nodes, progress), 'locked');

  progress = applyLessonCompletion(progress, mod1.nodes[0].id, 20, 100, new Date('2026-12-13T10:00:00Z'));
  assert.equal(getNodeStatus(mod1.nodes[0], mod1.nodes, progress), 'completed');
  assert.equal(getNodeStatus(mod1.nodes[1], mod1.nodes, progress), 'current');

  const stats = getModuleProgress(mod1, progress);
  assert.equal(stats.completed, 1);
  assert.equal(stats.total, mod1.nodes.length);
  assert.ok(stats.percent > 0);
});

test('applyLessonCompletion increments streak from 0 to 1 on first lesson and updates XP', () => {
  const base = createInitialProgress();
  assert.equal(base.streak, 0);
  assert.equal(base.xp, 0);

  const day1First = applyLessonCompletion(
    base,
    'm1-n1',
    20,
    100,
    new Date('2026-12-13T12:00:00')
  );
  assert.equal(day1First.streak, 1);
  assert.equal(day1First.xp, 20);
  assert.equal(day1First.dailyXp, 20);
  assert.equal(day1First.lastLessonDate, '2026-12-13');

  const day1Second = applyLessonCompletion(
    day1First,
    'm1-n2',
    15,
    80,
    new Date('2026-12-13T15:00:00')
  );
  assert.equal(day1Second.streak, 1);
  assert.equal(day1Second.xp, 35);
  assert.equal(day1Second.dailyXp, 35);
});

test('mistake tracking records, retrieves, and clears mistakes', () => {
  let progress = createInitialProgress();
  progress = recordMistake(progress, 'm1-n1-e1');
  progress = recordMistake(progress, 'm1-n1-e1');
  assert.deepEqual(progress.mistakeExerciseIds, ['m1-n1-e1']);

  const found = getMistakeExercises(ITALIAN_COURSE, progress.mistakeExerciseIds);
  assert.equal(found.length, 1);
  assert.equal(found[0].id, 'm1-n1-e1');

  progress = clearMistake(progress, 'm1-n1-e1');
  assert.deepEqual(progress.mistakeExerciseIds, []);
});

test('functional hearts system deducts, earns, and regenerates over time', () => {
  const startMs = 1_000_000;
  let progress = createInitialProgress();

  progress = deductHeart(progress, startMs);
  assert.equal(progress.hearts, 4);
  assert.equal(progress.lastHeartRegenAt, startMs);

  progress = deductHeart(progress, startMs + 1000);
  assert.equal(progress.hearts, 3);
  assert.equal(getMsUntilNextHeart(progress, startMs + 1000), HEART_REGEN_MS - 1000);

  // After 1 interval, 1 heart regenerates
  progress = applyHeartRegeneration(progress, startMs + HEART_REGEN_MS + 500);
  assert.equal(progress.hearts, 4);

  // Earning a heart via practice restores to full 5 and clears timer
  progress = earnHeart(progress, startMs + HEART_REGEN_MS + 1000);
  assert.equal(progress.hearts, 5);
  assert.equal(progress.lastHeartRegenAt, null);

  const recoveryPool = getHeartRecoveryExercises(ITALIAN_COURSE, 'mod-1', 3);
  assert.equal(recoveryPool.length, 3);
});

test('claimChestReward is idempotent and awards XP from 0', () => {
  let progress = createInitialProgress();
  progress = claimChestReward(progress, 'm1-n5', 25, new Date('2026-12-13T12:00:00'));
  assert.equal(progress.xp, 25);
  assert.ok(progress.claimedChestIds.includes('m1-n5'));

  const duplicate = claimChestReward(progress, 'm1-n5', 25);
  assert.equal(duplicate.xp, 25);
});

test('getLeagueStatus computes real solo tier progression with no fake rivals', () => {
  const bronze = getLeagueStatus(0);
  assert.equal(bronze.name, 'Brązowa Liga');
  assert.equal(bronze.tierIndex, 1);
  assert.equal(bronze.nextLeagueName, 'Srebrna Liga');
  assert.equal(bronze.xpToNextLeague, 120);
  assert.equal('standings' in bronze, false);

  const gold = getLeagueStatus(300);
  assert.equal(gold.name, 'Złota Liga');
  assert.equal(gold.nextLeagueName, 'Szmaragdowa Liga');
  assert.equal(gold.xpToNextLeague, 200);

  const ruby = getLeagueStatus(900);
  assert.equal(ruby.name, 'Rubinowa Liga');
  assert.equal(ruby.nextLeagueName, null);
  assert.equal(ruby.xpToNextLeague, 0);
  assert.equal(ruby.progressPercent, 100);
});

test('buildShuffledTokens and buildMatchPairsForModule are deterministic', () => {
  const tokensA = buildShuffledTokens(['Ciao', 'come', 'stai?'], ['bene', 'grazie'], 'seed-1');
  const tokensB = buildShuffledTokens(['Ciao', 'come', 'stai?'], ['bene', 'grazie'], 'seed-1');
  assert.deepEqual(tokensA, tokensB);
  assert.equal(tokensA.length, 5);

  const pairs = buildMatchPairsForModule(ITALIAN_COURSE[0].vocabList, 5);
  assert.equal(pairs.length, 5);
});

import {
  computeAchievements,
  createUserProfile,
  formatJoinDatePl,
  getAverageAccuracy,
  normalizeUsername,
} from './profileLogic';
import { COURSES_CATALOG } from '../data/coursesCatalog';

test('course catalog has active Italian and English courses and upcoming inactive courses', () => {
  const active = COURSES_CATALOG.filter((c) => c.active);
  const upcoming = COURSES_CATALOG.filter((c) => !c.active);
  assert.equal(active.length, 2);
  assert.deepEqual(
    active.map((c) => c.id),
    ['it', 'en']
  );
  assert.ok(upcoming.length >= 4);
});

test('profile creation normalizes username, formats join date, and computes achievements', () => {
  assert.equal(normalizeUsername('Kamil Żurak!'), 'kamilzurak');
  const profile = createUserProfile('Kamil', '', 'emerald', new Date('2026-12-13T10:00:00Z'));
  assert.equal(profile.displayName, 'Kamil');
  assert.equal(profile.username, 'kamil');
  assert.equal(profile.joinedAt, '2026-12-13');
  assert.equal(formatJoinDatePl(profile.joinedAt), 'grudzień 2026');

  let progress = createInitialProgress();
  assert.equal(getAverageAccuracy(progress), null);
  let achievements = computeAchievements(progress, ITALIAN_COURSE);
  assert.equal(achievements.every((a) => !a.unlocked), true);

  progress = applyLessonCompletion(progress, 'm1-n1', 20, 100, new Date('2026-12-13T10:00:00Z'));
  assert.equal(getAverageAccuracy(progress), 100);
  achievements = computeAchievements(progress, ITALIAN_COURSE);
  assert.equal(achievements.find((a) => a.id === 'first-lesson')?.unlocked, true);
});

test('course score starts at 1,0 and scales up as nodes complete', () => {
  let progress = createInitialProgress();
  const initialScore = calculateCourseScore(ITALIAN_COURSE, progress);
  assert.equal(initialScore, 1);
  assert.equal(formatCourseScorePl(initialScore), '1,0');

  progress = applyLessonCompletion(progress, 'm1-n1', 15, 100, new Date('2026-12-13T10:00:00Z'));
  const updatedScore = calculateCourseScore(ITALIAN_COURSE, progress);
  assert.ok(updatedScore > 1);
});

test('daily quests track lessons, perfect lessons, study minutes, and idempotent chest claims', () => {
  const now = new Date('2026-12-13T12:00:00');
  let progress = createInitialProgress();

  let quests = computeDailyQuests(progress, now);
  assert.equal(quests.length, 3);
  assert.equal(quests[0].title, 'Rozpocznij serię');
  assert.equal(quests[0].current, 0);
  assert.equal(quests[1].title, 'Spędź 3 minuty na nauce');
  assert.equal(quests[2].title, 'Ukończ 2 idealne lekcje');

  // Cannot claim incomplete quest
  const unchanged = claimDailyQuestReward(progress, 'quest-streak', now);
  assert.equal(unchanged.xp, 0);

  progress = applyLessonCompletion(progress, 'm1-n1', 20, 100, now);
  progress = recordStudySeconds(progress, 185, now);
  quests = computeDailyQuests(progress, now);
  assert.equal(quests[0].completed, true);
  assert.equal(quests[1].completed, true);
  assert.equal(quests[2].current, 1);

  progress = claimDailyQuestReward(progress, 'quest-streak', now);
  assert.equal(progress.xp, 35);
  const duplicateClaim = claimDailyQuestReward(progress, 'quest-streak', now);
  assert.equal(duplicateClaim.xp, 35);
});

test('section jump test builds section exercises and unlocks target section when completed', () => {
  const mod1 = ITALIAN_COURSE[0];
  const jumpExercises = getJumpTestExercisesForSection(mod1, 5, 5);
  assert.equal(jumpExercises.length, 5);

  const mod2 = ITALIAN_COURSE[1];
  const mod2JumpExercises = getJumpTestExercisesForSection(mod2, 3, 5);
  assert.equal(mod2JumpExercises.length, 5);

  const now = new Date('2026-12-13T14:00:00');
  let progress = createInitialProgress();
  progress = applySectionJumpCompletion(progress, mod1.nodes, 5, 30, 100, now);

  // Sections 1-4 completed, Sekcja 5 becomes current
  const sec5FirstNode = mod1.nodes.find((n) => n.sectionNumber === 5)!;
  const sec1Chest = mod1.nodes.find((n) => n.kind === 'chest' && n.sectionNumber === 1)!;
  assert.equal(getNodeStatus(sec5FirstNode, mod1.nodes, progress), 'current');
  assert.ok(progress.claimedChestIds.includes(sec1Chest.id));
});

test('soundEffects keyboard-tap clicks, Dune desert chimes, and Arrakis celebration soundscape configure Web Audio nodes safely', () => {
  // Safe no-op in Node without window
  assert.doesNotThrow(() => {
    playClickSound(true);
    playCheckPressSound(true);
    playLessonStartSound(true);
    playTilePopSound(true, 0);
    playTileRemoveSound(true);
    playCorrectSound(true, 1);
    playCorrectSound(true, 5);
    playCelebrationSound(true);
    playWrongSound(true);
    playClickSound(false);
    playCheckPressSound(false);
    playLessonStartSound(false);
    playCorrectSound(false, 1);
    playCelebrationSound(false);
    playWrongSound(false);
  });

  // Verify Web Audio oscillator frequency envelopes & noise bursts with lightweight AudioContext stub
  const freqEvents: Array<{ type: 'set' | 'exp'; value: number; time: number }> = [];
  const createdOscillators: number[] = [];
  const createdBufferSources: number[] = [];
  let compressorCreated = false;

  class StubParam {
    value = 0;
    setValueAtTime(value: number, time: number) {
      freqEvents.push({ type: 'set', value, time });
    }
    linearRampToValueAtTime() {}
    exponentialRampToValueAtTime(value: number, time: number) {
      freqEvents.push({ type: 'exp', value, time });
    }
  }

  class StubAudioContext {
    currentTime = 10;
    state = 'running';
    sampleRate = 44100;
    destination = {};
    resume() {
      return Promise.resolve();
    }
    createGain() {
      return { gain: new StubParam(), connect() {} };
    }
    createDynamicsCompressor() {
      compressorCreated = true;
      return {
        threshold: { value: 0 },
        knee: { value: 0 },
        ratio: { value: 0 },
        attack: { value: 0 },
        release: { value: 0 },
        connect() {},
      };
    }
    createBiquadFilter() {
      return { type: 'lowpass', Q: { value: 1 }, frequency: new StubParam(), connect() {} };
    }
    createBuffer(_channels: number, length: number) {
      const data = new Float32Array(length);
      return { getChannelData: () => data };
    }
    createBufferSource() {
      createdBufferSources.push(1);
      return { buffer: null, connect() {}, start() {}, stop() {} };
    }
    createOscillator() {
      createdOscillators.push(1);
      return {
        type: 'sine',
        frequency: new StubParam(),
        connect() {},
        start() {},
        stop() {},
      };
    }
  }

  const prevWindow = (globalThis as unknown as { window?: unknown }).window;
  (globalThis as unknown as { window?: unknown }).window = {
    AudioContext: StubAudioContext,
  };

  try {
    // Clean message-typing keypress clicks use dual ultra-short oscillators with zero crunchy noise burst
    const beforeTapBuf = createdBufferSources.length;
    const beforeTapOsc = createdOscillators.length;
    playClickSound(true);
    playTilePopSound(true, 1);
    playTileRemoveSound(true);
    assert.equal(
      createdBufferSources.length - beforeTapBuf,
      0,
      'Expected clean zero-noise impulse for each keyboard/option tap (no crunch/hiss)'
    );
    assert.equal(
      createdOscillators.length - beforeTapOsc,
      6,
      'Expected clean body + leading edge micro-impulse oscillators per tap'
    );

    // Tactile SPRAWDŹ crunch-press sound (cushioned press body + 3 staggered sand/clay grain bursts)
    const beforeCheckBuf = createdBufferSources.length;
    const beforeCheckOsc = createdOscillators.length;
    playCheckPressSound(true);
    assert.equal(
      createdBufferSources.length - beforeCheckBuf,
      3,
      'Expected 3 staggered sand/clay crunch bursts on SPRAWDŹ press'
    );
    assert.equal(
      createdOscillators.length - beforeCheckOsc,
      1,
      'Expected single cushioned low-mid press body oscillator on SPRAWDŹ press'
    );

    // Relaxing squishy stress-ball ("gniotek") sound on lesson start / repeat
    const beforeStartBuf = createdBufferSources.length;
    const beforeStartOsc = createdOscillators.length;
    playLessonStartSound(true);
    assert.equal(
      createdOscillators.length - beforeStartOsc,
      2,
      'Expected dual elastic squeeze + rebound oscillators on lesson start/repeat'
    );
    assert.equal(
      createdBufferSources.length - beforeStartBuf,
      1,
      'Expected soft sand/flour noise swell inside squishy stress-ball start sound'
    );

    // Desert oud/fifth chime on correct answers (D5 -> A5 rising to A5 -> E6 on combo 5)
    playCorrectSound(true, 1);
    assert.equal(compressorCreated, true, 'Expected mastering compressor on SFX bus');
    assert.ok(createdOscillators.length >= 10, 'Expected layered oud + spice chime oscillators');
    assert.ok(
      freqEvents.some((e) => Math.abs(e.value - 587.33) < 0.1) &&
        freqEvents.some((e) => Math.abs(e.value - 880.0) < 0.1),
      'Expected open desert D5 -> A5 fifth chime on base correct answer'
    );

    const beforeCombo = freqEvents.length;
    playCorrectSound(true, 5);
    assert.ok(
      freqEvents.slice(beforeCombo).some((e) => Math.abs(e.value - 1318.51) < 0.2),
      'Expected combo streak transposition up to E6'
    );

    // Epic Dune stage-complete soundscape (wind + drums + Phrygian horns + desert lead + shimmer)
    const beforeCelebOsc = createdOscillators.length;
    const beforeCelebBuf = createdBufferSources.length;
    playCelebrationSound(true);
    assert.ok(
      createdOscillators.length - beforeCelebOsc >= 40,
      'Expected full layered Dune horn swell, Arrakis drums, desert lead, and spice shimmer'
    );
    assert.ok(
      createdBufferSources.length - beforeCelebBuf >= 1,
      'Expected swept desert wind atmosphere layer'
    );
    assert.ok(
      freqEvents.some((e) => Math.abs(e.value - 73.42) < 0.5) &&
        freqEvents.some((e) => Math.abs(e.value - 155.56) < 1.2),
      'Expected deep D2 Arrakis sub-bass pulse and detuned Phrygian Eb3 brass tension'
    );

    const beforeWrong = freqEvents.length;
    playWrongSound(true);
    const wrongRamps = freqEvents.slice(beforeWrong).filter((e) => e.type === 'exp');
    assert.ok(wrongRamps.some((e) => e.value < 120), 'Expected deep downward Phrygian horn sigh on wrong answer');
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as unknown as { window?: unknown }).window;
    } else {
      (globalThis as unknown as { window?: unknown }).window = prevWindow;
    }
  }
});

test('extractLearnedVocabulary and SRS scheduling track learned words, intervals, and due review priority', () => {
  assert.deepEqual(extractLearnedVocabulary(ITALIAN_COURSE, []), []);

  const learned = extractLearnedVocabulary(ITALIAN_COURSE, ['m1-n1', 'm1-n6']);
  assert.ok(learned.length >= 6, 'Expected words extracted from completed lesson and story');
  assert.ok(learned.some((w) => w.key === 'caffè' && w.pl === 'kawa'));
  assert.ok(learned.some((w) => w.nodeId === 'm1-n6'), 'Expected story dialogue extracted too');

  // Unique keys only
  const uniqueKeys = new Set(learned.map((w) => w.key));
  assert.equal(uniqueKeys.size, learned.length);

  const t0 = 1_700_000_000_000;
  let progress = createInitialProgress();
  assert.equal(getVocabReviewStatus('caffè', progress.vocabSrs, t0), 'new');
  assert.equal(formatNextIntervalPl(undefined, 'hard'), 'za 10 min');
  assert.equal(formatNextIntervalPl(undefined, 'good'), 'za 1 dzień');
  assert.equal(formatNextIntervalPl(undefined, 'easy'), 'za 3 dni');

  // Rating 'good' climbs 1 -> 3 -> 7 days
  progress = rateVocabSrsItem(progress, 'caffè', 'good', t0);
  assert.equal(progress.vocabSrs['caffè'].intervalDays, 1);
  assert.equal(getVocabReviewStatus('caffè', progress.vocabSrs, t0 + 1000), 'mastered');
  assert.equal(
    getVocabReviewStatus('caffè', progress.vocabSrs, t0 + 25 * 60 * 60 * 1000),
    'due'
  );

  progress = rateVocabSrsItem(progress, 'caffè', 'good', t0 + 25 * 60 * 60 * 1000);
  assert.equal(progress.vocabSrs['caffè'].intervalDays, 3);

  // Rating 'hard' schedules a 10-minute retry and resets repetitions
  progress = rateVocabSrsItem(progress, 'tè', 'hard', t0);
  assert.equal(progress.vocabSrs['tè'].repetitions, 0);
  assert.equal(getVocabReviewStatus('tè', progress.vocabSrs, t0 + 5 * 60 * 1000), 'mastered');
  assert.equal(getVocabReviewStatus('tè', progress.vocabSrs, t0 + 11 * 60 * 1000), 'due');

  // Due words are prioritized ahead of new words in review queue
  const queue = buildSrsReviewQueue(learned, progress.vocabSrs, t0 + 11 * 60 * 1000, 5);
  assert.equal(queue[0].key, 'tè');
});

test('evaluateTypedAnswer folds both Italian accents and Polish diacritics smoothly', () => {
  const itExact = evaluateTypedAnswer('Un caffè, per favore', undefined, 'un caffè, per favore');
  assert.equal(itExact.isCorrect, true);
  assert.equal(itExact.exactAccentMatch, true);

  const itFolded = evaluateTypedAnswer('Un caffè, per favore', undefined, 'un caffe per favore');
  assert.equal(itFolded.isCorrect, true);
  assert.equal(itFolded.exactAccentMatch, false);

  const plExact = evaluateTypedAnswer('Dziękuję bardzo', undefined, 'Dziękuję bardzo');
  assert.equal(plExact.isCorrect, true);
  assert.equal(plExact.exactAccentMatch, true);

  const plFolded = evaluateTypedAnswer('Dziękuję bardzo', undefined, 'dziekuje bardzo');
  assert.equal(plFolded.isCorrect, true);
  assert.equal(plFolded.exactAccentMatch, false);
});



