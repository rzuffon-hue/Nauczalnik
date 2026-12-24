import React, { useState } from 'react';
import { ArrowBigUp, Delete, RotateCcw } from 'lucide-react';

export const ITALIAN_ACCENT_CHARS = ['à', 'è', 'é', 'ì', 'ò', 'ù', '’'];
const POLISH_DIACRITIC_CHARS = ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'];

const QWERTY_ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
const QWERTY_ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
const QWERTY_ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];

interface ItalianKeyboardProps {
  onChar: (char: string) => void;
  onBackspace: () => void;
  onClear?: () => void;
  canClear?: boolean;
  disabled?: boolean;
  showPolishRow?: boolean;
  isLegendaryMode?: boolean;
}

export const ItalianKeyboard: React.FC<ItalianKeyboardProps> = ({
  onChar,
  onBackspace,
  onClear,
  canClear = false,
  disabled = false,
  showPolishRow = false,
  isLegendaryMode = false,
}) => {
  const [shiftActive, setShiftActive] = useState(false);

  const handleLetterPress = (lowerLetter: string) => {
    if (disabled) return;
    const output = shiftActive ? lowerLetter.toLocaleUpperCase('it-IT') : lowerLetter;
    onChar(output);
    if (shiftActive) {
      setShiftActive(false);
    }
  };

  const handleSpecialPress = (ch: string) => {
    if (disabled) return;
    const output =
      shiftActive && /[a-zàèéìòùąćęłńóśźż]/i.test(ch)
        ? ch.toLocaleUpperCase('it-IT')
        : ch;
    onChar(output);
    if (shiftActive) {
      setShiftActive(false);
    }
  };

  const containerClass = isLegendaryMode
    ? 'rounded-2xl bg-gradient-to-b from-[#F5E4C3] via-[#EED6AB] to-[#E5C287] dark:from-[#2B2012] dark:to-[#1F170D] border border-[#C2621A]/60 shadow-sm p-2 sm:p-3 space-y-2 select-none'
    : 'rounded-2xl bg-[#E8DCC6] dark:bg-[#1C1713] border border-[#C8B594] dark:border-[#3A3024] p-2 sm:p-3 space-y-2 select-none';

  const specialKeyClass = isLegendaryMode
    ? 'btn-3d min-w-[34px] sm:min-w-[40px] h-9 sm:h-10 px-2 rounded-xl bg-gradient-to-b from-[#F6DDA6] to-[#E7C278] hover:from-[#FBE8BF] hover:to-[#F0CF8E] border border-[#B45309] border-b-3 border-b-[#92400E] text-[#2A1A10] font-extrabold text-sm sm:text-base flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
    : 'btn-3d min-w-[34px] sm:min-w-[40px] h-9 sm:h-10 px-2 rounded-xl bg-[#FAF5EA] hover:bg-[#F3E9D6] dark:bg-[#28211A] dark:hover:bg-[#332A21] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 border-b-[#9C8461] dark:border-b-[#120E0B] text-[#1E1810] dark:text-[#F4ECE0] font-extrabold text-sm sm:text-base flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const letterKeyClass = isLegendaryMode
    ? 'btn-3d h-10 sm:h-11 rounded-xl bg-[#FCF6EA] hover:bg-[#FAF0DB] active:bg-[#F3E0BC] border border-[#C2621A]/50 border-b-3 border-b-[#B45309] text-[#2A1A10] font-bold text-sm sm:text-base flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
    : 'btn-3d h-10 sm:h-11 rounded-xl bg-[#FAF5EA] hover:bg-[#F3E9D6] dark:bg-[#231D17] dark:hover:bg-[#2E261E] border border-[#C8B594] dark:border-[#4A3D2D] border-b-3 border-b-[#A58D6B] dark:border-b-[#120E0B] text-[#1E1810] dark:text-[#F4ECE0] font-bold text-sm sm:text-base flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const actionKeyClass = isLegendaryMode
    ? 'btn-3d h-10 sm:h-11 rounded-xl bg-[#ECCE98] hover:bg-[#E4BE7A] border border-[#B45309] border-b-3 border-b-[#92400E] text-[#2A1A10] font-extrabold text-xs sm:text-sm flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
    : 'btn-3d h-10 sm:h-11 rounded-xl bg-[#DDD0B8] hover:bg-[#CFC0A3] dark:bg-[#2A221B] dark:hover:bg-[#362C23] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 border-b-[#9C8461] dark:border-b-[#120E0B] text-[#2A2016] dark:text-[#F4ECE0] font-extrabold text-xs sm:text-sm flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div
      className={containerClass}
      role="group"
      aria-label="Klawiatura ekranowa ze znakami włoskimi"
    >
      {/* Special Italian Accent Characters Bar */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span
          className={`text-[11px] font-extrabold mr-1 ${
            isLegendaryMode ? 'text-[#78350F] dark:text-[#FCD34D]' : 'text-[#6B5A45] dark:text-[#B8A58C]'
          }`}
        >
          Znaki włoskie:
        </span>
        {ITALIAN_ACCENT_CHARS.map((ch) => {
          const display =
            shiftActive && /[a-zàèéìòù]/i.test(ch)
              ? ch.toLocaleUpperCase('it-IT')
              : ch;
          return (
            <button
              key={ch}
              type="button"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSpecialPress(ch)}
              aria-label={`Wstaw znak ${display}`}
              className={specialKeyClass}
            >
              {display}
            </button>
          );
        })}
      </div>

      {/* Optional Polish Diacritics Bar when translating IT -> PL */}
      {showPolishRow && (
        <div className="flex flex-wrap items-center justify-center gap-1">
          <span
            className={`text-[11px] font-bold mr-1 ${
              isLegendaryMode ? 'text-amber-800' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Polskie:
          </span>
          {POLISH_DIACRITIC_CHARS.map((ch) => {
            const display = shiftActive ? ch.toLocaleUpperCase('pl-PL') : ch;
            return (
              <button
                key={ch}
                type="button"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSpecialPress(ch)}
                aria-label={`Wstaw polski znak ${display}`}
                className={`${specialKeyClass} min-w-[30px] sm:min-w-[34px] h-8 text-xs sm:text-sm`}
              >
                {display}
              </button>
            );
          })}
        </div>
      )}

      {/* Full QWERTY Keyboard Rows */}
      <div className="space-y-1.5 pt-0.5">
        {/* Row 1: Q - P */}
        <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
          {QWERTY_ROW_1.map((letter) => {
            const label = shiftActive ? letter.toUpperCase() : letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleLetterPress(letter)}
                aria-label={`Litera ${label}`}
                className={letterKeyClass}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Row 2: A - L */}
        <div className="grid grid-cols-9 gap-1 sm:gap-1.5 px-3 sm:px-6">
          {QWERTY_ROW_2.map((letter) => {
            const label = shiftActive ? letter.toUpperCase() : letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleLetterPress(letter)}
                aria-label={`Litera ${label}`}
                className={letterKeyClass}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Row 3: Shift + Z - M + Backspace */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setShiftActive((prev) => !prev)}
            aria-pressed={shiftActive}
            aria-label="Wielkie litery (Shift)"
            className={`flex-[1.4] ${
              shiftActive
                ? 'btn-3d h-10 sm:h-11 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 border border-amber-600 border-b-3 border-b-amber-700 text-amber-950 font-extrabold flex items-center justify-center cursor-pointer'
                : actionKeyClass
            }`}
          >
            <ArrowBigUp
              className={`w-4 h-4 sm:w-5 sm:h-5 ${shiftActive ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>

          {QWERTY_ROW_3.map((letter) => {
            const label = shiftActive ? letter.toUpperCase() : letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleLetterPress(letter)}
                aria-label={`Litera ${label}`}
                className={`flex-1 ${letterKeyClass}`}
              >
                {label}
              </button>
            );
          })}

          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onBackspace}
            aria-label="Usuń ostatni znak"
            className={`flex-[1.5] ${actionKeyClass}`}
          >
            <Delete className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Row 4: Punctuation + Spacebar + Clear */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => handleSpecialPress(',')}
            aria-label="Przecinek"
            className={`w-10 sm:w-12 ${actionKeyClass}`}
          >
            ,
          </button>
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => handleSpecialPress("'")}
            aria-label="Apostrof"
            className={`w-10 sm:w-12 ${actionKeyClass}`}
          >
            '
          </button>
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onChar(' ')}
            aria-label="Spacja"
            className={`flex-1 ${letterKeyClass} text-xs sm:text-sm font-semibold`}
          >
            Spacja
          </button>
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => handleSpecialPress('.')}
            aria-label="Kropka"
            className={`w-10 sm:w-12 ${actionKeyClass}`}
          >
            .
          </button>
          <button
            type="button"
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => handleSpecialPress('?')}
            aria-label="Znak zapytania"
            className={`w-10 sm:w-12 ${actionKeyClass}`}
          >
            ?
          </button>
          {onClear && (
            <button
              type="button"
              disabled={disabled || !canClear}
              onMouseDown={(e) => e.preventDefault()}
              onClick={onClear}
              aria-label="Wyczyść wpisany tekst"
              title="Wyczyść"
              className={`w-10 sm:w-12 ${actionKeyClass}`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
