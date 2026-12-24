import { LanguageCourseInfo } from '../types/course';

export const COURSES_CATALOG: LanguageCourseInfo[] = [
  {
    id: 'it',
    namePl: 'Włoski',
    nativeName: 'Italiano',
    tagline: '12 modułów · Gramatyka, historie i audio it-IT',
    cefrRange: 'CEFR Intro – B2',
    active: true,
  },
  {
    id: 'en',
    namePl: 'Angielski',
    nativeName: 'English',
    tagline: '12 modułów · Gramatyka, historie i audio en-GB',
    cefrRange: 'CEFR Intro – B2',
    active: true,
  },
  {
    id: 'es',
    namePl: 'Hiszpański',
    nativeName: 'Español',
    tagline: 'Rozmówki na wakacje, czasowniki i kultura',
    cefrRange: 'CEFR A1 – B1',
    active: false,
  },
  {
    id: 'de',
    namePl: 'Niemiecki',
    nativeName: 'Deutsch',
    tagline: 'Sytuacje codzienne, praca i gramatyka',
    cefrRange: 'CEFR A1 – B1',
    active: false,
  },
  {
    id: 'fr',
    namePl: 'Francuski',
    nativeName: 'Français',
    tagline: 'Wymowa, kawiarnia i codzienne zwroty',
    cefrRange: 'CEFR A1 – B1',
    active: false,
  },
  {
    id: 'ja',
    namePl: 'Japoński',
    nativeName: '日本語',
    tagline: 'Hiragana, katakana i pierwsze dialogi',
    cefrRange: 'JLPT N5',
    active: false,
  },
];
