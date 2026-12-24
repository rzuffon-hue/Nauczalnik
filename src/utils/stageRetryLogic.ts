export const STAGE_MAX_CORRECTIONS = 1;

export interface StageRetryState {
  maxCorrections: number;
  remainingCorrections: number;
  correctedMistakes: number;
  usedRetryOnCurrentExercise: boolean;
}

export type StageAttemptOutcome =
  | 'correct'
  | 'corrected'
  | 'retry_offered'
  | 'wrong';

export interface StageAttemptResult {
  nextState: StageRetryState;
  outcome: StageAttemptOutcome;
  shouldPenalize: boolean;
  shouldAdvanceCorrectCount: boolean;
}

export function createStageRetryState(
  maxCorrections: number = STAGE_MAX_CORRECTIONS
): StageRetryState {
  const safeMax = Math.max(0, Math.floor(maxCorrections));
  return {
    maxCorrections: safeMax,
    remainingCorrections: safeMax,
    correctedMistakes: 0,
    usedRetryOnCurrentExercise: false,
  };
}

export function evaluateStageAttempt(
  state: StageRetryState,
  isCorrect: boolean
): StageAttemptResult {
  if (isCorrect) {
    const wasCorrected = state.usedRetryOnCurrentExercise;
    return {
      nextState: {
        ...state,
        correctedMistakes: wasCorrected
          ? state.correctedMistakes + 1
          : state.correctedMistakes,
      },
      outcome: wasCorrected ? 'corrected' : 'correct',
      shouldPenalize: false,
      shouldAdvanceCorrectCount: true,
    };
  }

  if (!state.usedRetryOnCurrentExercise && state.remainingCorrections > 0) {
    return {
      nextState: {
        ...state,
        remainingCorrections: state.remainingCorrections - 1,
        usedRetryOnCurrentExercise: true,
      },
      outcome: 'retry_offered',
      shouldPenalize: false,
      shouldAdvanceCorrectCount: false,
    };
  }

  return {
    nextState: state,
    outcome: 'wrong',
    shouldPenalize: true,
    shouldAdvanceCorrectCount: false,
  };
}

export function advanceRetryToNextExercise(
  state: StageRetryState
): StageRetryState {
  if (!state.usedRetryOnCurrentExercise) {
    return state;
  }
  return {
    ...state,
    usedRetryOnCurrentExercise: false,
  };
}

export function buildAnswerSignature(parts: {
  selectedTokens?: string[];
  selectedOptionIndex?: number | null;
  selectedFillOption?: string | null;
  typedAnswer?: string;
}): string {
  if (parts.selectedOptionIndex !== undefined && parts.selectedOptionIndex !== null) {
    return `opt:${parts.selectedOptionIndex}`;
  }
  if (parts.selectedFillOption !== undefined && parts.selectedFillOption !== null) {
    return `fill:${parts.selectedFillOption}`;
  }
  if (parts.selectedTokens && parts.selectedTokens.length > 0) {
    return `tokens:${parts.selectedTokens.join('|')}`;
  }
  if (parts.typedAnswer !== undefined) {
    return `typed:${parts.typedAnswer.trim().toLowerCase()}`;
  }
  return '';
}

export function getCorrectedMistakeSummary(correctedMistakes: number): {
  title: string;
  description: string;
} | null {
  if (correctedMistakes <= 0) return null;
  if (correctedMistakes === 1) {
    return {
      title: 'Poprawiony błąd w tym etapie',
      description:
        'Wykorzystałeś drugą szansę i poprawiłeś 1 błędną odpowiedź bez utraty serca.',
    };
  }
  return {
    title: `Poprawione błędy: ${correctedMistakes}`,
    description: `Poprawiono ${correctedMistakes} błędne odpowiedzi dzięki szansie poprawy.`,
  };
}
