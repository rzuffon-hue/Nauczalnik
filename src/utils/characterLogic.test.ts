import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHARACTER_IDS,
  getCharacterAriaMoodLabel,
  getCharacterDisplayName,
  getCharacterDuneProfile,
  getMoodDuneCue,
  pickCharacterForExercise,
  pickCharacterForSpeaker,
  resolveCharacterMood,
  resolveSpeechBubbleTypography,
} from './characterLogic';

test('pickCharacterForExercise is deterministic and covers full 14-character cast', () => {
  const first = pickCharacterForExercise('m1-l1-ex1', 'multiple-choice');
  const second = pickCharacterForExercise('m1-l1-ex1', 'multiple-choice');
  assert.equal(first, second);
  assert.equal(CHARACTER_IDS.length, 14);
  assert.ok(CHARACTER_IDS.includes(first));

  const seen = new Set(
    Array.from({ length: 180 }, (_, idx) =>
      pickCharacterForExercise(`m1-l1-ex-${idx}-${idx * 7}`, 'word-bank')
    )
  );
  assert.equal(seen.size, CHARACTER_IDS.length);
});

test('pickCharacterForSpeaker maps story speakers consistently across expanded cast', () => {
  assert.equal(pickCharacterForSpeaker('Marco'), 'marco');
  assert.equal(pickCharacterForSpeaker('Sofia'), 'sofia');
  assert.equal(pickCharacterForSpeaker('Giulia'), 'chiara');
  assert.equal(pickCharacterForSpeaker('Matteo'), 'luca');
  assert.equal(pickCharacterForSpeaker('Valeria'), 'valeria');
  assert.equal(pickCharacterForSpeaker('Stilgar'), 'stilgar');
  assert.equal(pickCharacterForSpeaker('Dalia'), 'dalia');
  assert.equal(pickCharacterForSpeaker('Falcon'), 'falcon');
  assert.equal(pickCharacterForSpeaker('Bram'), 'bram');
  assert.equal(pickCharacterForSpeaker('Nonna Rosa'), 'nonna');
  assert.equal(pickCharacterForSpeaker('Ty'), 'orso');
  assert.equal(pickCharacterForSpeaker('Narrator'), 'panda');
  assert.equal(pickCharacterForSpeaker(undefined), 'panda');
});

test('resolveCharacterMood prioritizes feedback, speaking, thinking, then reading/idle', () => {
  assert.equal(
    resolveCharacterMood({
      feedbackCorrect: true,
      isSpeakingAudio: true,
      isThinkingIdle: true,
      isReadingExercise: true,
    }),
    'happy'
  );
  assert.equal(
    resolveCharacterMood({
      feedbackCorrect: false,
      isSpeakingAudio: false,
      isThinkingIdle: true,
    }),
    'sad'
  );
  assert.equal(
    resolveCharacterMood({
      feedbackCorrect: null,
      isSpeakingAudio: true,
      isThinkingIdle: true,
    }),
    'speaking'
  );
  assert.equal(
    resolveCharacterMood({
      feedbackCorrect: null,
      isSpeakingAudio: false,
      isThinkingIdle: true,
      isReadingExercise: true,
    }),
    'thinking'
  );
  assert.equal(
    resolveCharacterMood({
      feedbackCorrect: null,
      isSpeakingAudio: false,
      isThinkingIdle: false,
      isReadingExercise: true,
    }),
    'reading'
  );
  assert.equal(
    resolveCharacterMood({
      feedbackCorrect: null,
      isSpeakingAudio: false,
      isThinkingIdle: false,
      isReadingExercise: false,
    }),
    'idle'
  );
});

test('display names, Dune profiles, and Polish mood descriptions exist for every cast member and mood', () => {
  for (const id of CHARACTER_IDS) {
    assert.ok(getCharacterDisplayName(id).length > 0);
    const dune = getCharacterDuneProfile(id);
    assert.ok(dune.roleLabel.length > 0);
    assert.ok(dune.accentTextClass.length > 0);
    assert.ok(dune.accentHex.startsWith('#'));
  }
  const leg = getCharacterDuneProfile('panda', true);
  assert.equal(leg.roleLabel, 'Próba Przyprawy');

  const moods = ['idle', 'reading', 'speaking', 'thinking', 'happy', 'sad'] as const;
  for (const mood of moods) {
    assert.ok(getCharacterAriaMoodLabel(mood).length > 0);
  }
  assert.equal(getMoodDuneCue('thinking'), '?');
  assert.equal(getMoodDuneCue('speaking'), '~');
  assert.equal(getMoodDuneCue('idle'), null);
});

test('resolveSpeechBubbleTypography scales short, medium/emoji, long Italian words, and sentences safely', () => {
  const shortCiao = resolveSpeechBubbleTypography('Ciao!', { isHero: true, hasSpeaker: true });
  assert.equal(shortCiao.tier, 'short');
  assert.equal(shortCiao.isCentered, true);

  const zucchero = resolveSpeechBubbleTypography('zucchero', {
    isHero: true,
    hasEmoji: true,
    hasSpeaker: true,
  });
  assert.equal(zucchero.tier, 'medium');
  assert.equal(zucchero.isCentered, true);

  const cornetto = resolveSpeechBubbleTypography('cornetto', {
    isHero: true,
    hasEmoji: true,
    hasSpeaker: true,
  });
  assert.equal(cornetto.tier, 'medium');
  assert.equal(cornetto.isCentered, true);

  const buongiorno = resolveSpeechBubbleTypography('Buongiorno!', {
    isHero: true,
    hasSpeaker: true,
  });
  assert.equal(buongiorno.tier, 'medium');
  assert.equal(buongiorno.isCentered, true);

  const arrivederci = resolveSpeechBubbleTypography('Arrivederci!', {
    isHero: true,
    hasSpeaker: true,
  });
  assert.equal(arrivederci.tier, 'long-word');
  assert.equal(arrivederci.isCentered, true);

  const longItalian = resolveSpeechBubbleTypography('cinquantacinque', {
    isHero: true,
    hasSpeaker: true,
  });
  assert.equal(longItalian.tier, 'long-word');

  const sentence = resolveSpeechBubbleTypography('Vorrei un cappuccino, per favore.', {
    isHero: false,
    hasSpeaker: true,
  });
  assert.equal(sentence.tier, 'sentence');
  assert.equal(sentence.isCentered, false);

  const customChild = resolveSpeechBubbleTypography('anything', { hasChildren: true });
  assert.equal(customChild.tier, 'sentence');
  assert.equal(customChild.isCompactHero, false);
});

