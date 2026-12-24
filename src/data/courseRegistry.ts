import { CourseLanguageId, CourseModule } from '../types/course';
import { GRAMMAR_GUIDE, GrammarRuleCard, ITALIAN_COURSE } from './italianCourse';
import { ENGLISH_COURSE, ENGLISH_GRAMMAR_GUIDE, ENGLISH_ICE_BRIDGE_LEVELS } from './englishCourse';
import { ICE_BRIDGE_LEVELS, IceBridgeLevel } from '../utils/iceBridgeLogic';

export type ActiveCourseId = 'it' | 'en';

export function resolveActiveCourseId(courseId?: string | null): ActiveCourseId {
  return courseId === 'en' ? 'en' : 'it';
}

export function getCourseModules(courseId?: CourseLanguageId | null): CourseModule[] {
  return resolveActiveCourseId(courseId) === 'en' ? ENGLISH_COURSE : ITALIAN_COURSE;
}

export function getGrammarGuide(courseId?: CourseLanguageId | null): GrammarRuleCard[] {
  return resolveActiveCourseId(courseId) === 'en' ? ENGLISH_GRAMMAR_GUIDE : GRAMMAR_GUIDE;
}

export function getCourseSpeechLang(courseId?: CourseLanguageId | null): 'it-IT' | 'en-GB' {
  return resolveActiveCourseId(courseId) === 'en' ? 'en-GB' : 'it-IT';
}

export function getIceBridgeLevels(courseId?: CourseLanguageId | null): IceBridgeLevel[] {
  return resolveActiveCourseId(courseId) === 'en' ? ENGLISH_ICE_BRIDGE_LEVELS : ICE_BRIDGE_LEVELS;
}

export interface CourseLanguageCopy {
  namePl: string;
  genitivePl: string; // "języka włoskiego" / "języka angielskiego"
  locativePhrase: string; // "po włosku" / "po angielsku"
  toLanguagePhrase: string; // "na włoski" / "na angielski"
  wordLabel: string; // "Włoskie słowo" / "Angielskie słowo"
  wordsLabel: string; // "Włoskie słowa" / "Angielskie słowa"
  adjPlural: string; // "Włoskie" / "Angielskie"
  showItalianKeyboard: boolean;
}

export function getCourseLanguageCopy(courseId?: CourseLanguageId | null): CourseLanguageCopy {
  if (resolveActiveCourseId(courseId) === 'en') {
    return {
      namePl: 'Angielski',
      genitivePl: 'języka angielskiego',
      locativePhrase: 'po angielsku',
      toLanguagePhrase: 'na angielski',
      wordLabel: 'Angielskie słowo',
      wordsLabel: 'Angielskie słowa',
      adjPlural: 'Angielskie',
      showItalianKeyboard: false,
    };
  }
  return {
    namePl: 'Włoski',
    genitivePl: 'języka włoskiego',
    locativePhrase: 'po włosku',
    toLanguagePhrase: 'na włoski',
    wordLabel: 'Włoskie słowo',
    wordsLabel: 'Włoskie słowa',
    adjPlural: 'Włoskie',
    showItalianKeyboard: true,
  };
}
