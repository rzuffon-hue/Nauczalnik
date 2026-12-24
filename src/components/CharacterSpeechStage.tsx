import React, { useState } from 'react';
import { HelpCircle, Volume2 } from 'lucide-react';
import { CharacterId, CharacterMood, resolveSpeechBubbleTypography } from '../utils/characterLogic';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';

interface CharacterSpeechStageProps {
  character: CharacterId;
  mood: CharacterMood;
  eyebrow?: string;
  visualEmoji?: string;
  phrase?: string;
  dottedUnderline?: boolean;
  hintText?: string;
  italianAudioText?: string;
  phoneticHint?: string;
  speakingRate?: 'normal' | 'slow' | null;
  hideAudio?: boolean;
  isLegendaryMode?: boolean;
  onSpeak?: (mode: 'normal' | 'slow') => void;
  rightSlotBadge?: React.ReactNode;
  layout?: 'side' | 'hero';
  children?: React.ReactNode;
}

export const CharacterSpeechStage: React.FC<CharacterSpeechStageProps> = ({
  character,
  mood,
  visualEmoji,
  phrase,
  dottedUnderline = false,
  hintText,
  italianAudioText,
  phoneticHint,
  speakingRate = null,
  hideAudio = false,
  isLegendaryMode = false,
  onSpeak,
  rightSlotBadge,
  layout = 'side',
  children,
}) => {
  const [showHint, setShowHint] = useState(false);
  const canSpeak = Boolean(italianAudioText && !hideAudio && onSpeak);
  const canShowHint = Boolean(dottedUnderline && hintText);
  const showHelperRow = canSpeak || canShowHint || Boolean(phoneticHint && !hideAudio);
  const isHero = layout === 'hero';
  const typography = resolveSpeechBubbleTypography(phrase, {
    isHero,
    hasEmoji: Boolean(visualEmoji),
    hasSpeaker: canSpeak,
    hasChildren: Boolean(children),
  });
  const isCompactHeroWord = typography.isCompactHero;
  const isCenteredPrompt = typography.isCentered && !children;

  const phraseSizeClass =
    typography.tier === 'short'
      ? 'text-[22px] min-[390px]:text-[25px] sm:text-[32px]'
      : typography.tier === 'medium'
      ? 'text-[18px] min-[390px]:text-[20px] sm:text-[26px]'
      : typography.tier === 'long-word'
      ? 'text-[15px] min-[390px]:text-[16.5px] sm:text-[22px]'
      : 'text-[15px] min-[390px]:text-[17px] sm:text-[21px]';

  const emojiSizeClass =
    typography.tier === 'short'
      ? 'text-xl min-[390px]:text-2xl sm:text-3xl'
      : 'text-lg min-[390px]:text-xl sm:text-2xl';

  const cardSurfaceClass = isLegendaryMode
    ? 'bg-[#FBF3E2] border-2 border-[#D4A46A] text-[#2A190B]'
    : 'bg-[#FAF5EA] dark:bg-[#171310] border-2 border-[#D6C6AA] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]';

  const pointerFillClass = isLegendaryMode
    ? 'fill-[#FBF3E2] stroke-[#D4A46A]'
    : 'fill-[#FAF5EA] dark:fill-[#171310] stroke-[#D6C6AA] dark:stroke-[#3A3024]';

  const pointerMaskClass = isLegendaryMode
    ? 'fill-[#FBF3E2]'
    : 'fill-[#FAF5EA] dark:fill-[#171310]';

  return (
    <div
      className={
        isHero
          ? 'mt-2 sm:mt-4 flex flex-row items-center sm:justify-center gap-2.5 sm:gap-5'
          : 'mt-1.5 sm:mt-3 flex flex-row items-center gap-2.5 sm:gap-4'
      }
    >
      {/* Expressive borderless character on the left — balanced so mobile bubbles never squeeze */}
      <div className="shrink-0 -ml-1.5 sm:-ml-2 self-end">
        <AnimatedCharacterSvg
          character={character}
          mood={mood}
          isLegendary={isLegendaryMode}
          className={
            isCompactHeroWord
              ? 'w-[116px] h-[128px] min-[390px]:w-[132px] min-[390px]:h-[146px] sm:w-[208px] sm:h-[228px] md:w-[236px] md:h-[258px]'
              : isHero
              ? 'w-[112px] h-[124px] min-[390px]:w-[126px] min-[390px]:h-[140px] sm:w-[192px] sm:h-[212px] md:w-[216px] md:h-[238px]'
              : 'w-[108px] h-[120px] min-[390px]:w-[122px] min-[390px]:h-[136px] sm:w-[178px] sm:h-[196px] md:w-[198px] md:h-[218px]'
          }
        />
      </div>

      {/* Right column: fluid speech bubble + subtle secondary helpers underneath */}
      <div
        className={`min-w-0 flex-1 flex flex-col items-stretch ${
          isCompactHeroWord ? 'max-w-md sm:max-w-[360px]' : 'max-w-md'
        }`}
      >
        <div
          data-testid="speech-bubble"
          className={`relative w-full min-w-0 rounded-2xl ${cardSurfaceClass}`}
        >
          {/* Clean left-pointing speech tail aimed at character */}
          <svg
            viewBox="0 0 12 18"
            className="w-3 h-4.5 absolute -left-[11px] top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M12 2L1 9L12 16Z"
              className={pointerFillClass}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect x="10" y="1" width="3" height="16" className={pointerMaskClass} />
          </svg>

          {/* Overflow-safe inner frame guarantees text, underline, and emoji never cross the border */}
          <div
            data-testid="speech-bubble-inner"
            className={`w-full min-w-0 overflow-hidden rounded-[14px] ${
              isCompactHeroWord
                ? 'px-3 py-3 min-[390px]:px-3.5 min-[390px]:py-3.5 sm:px-5 sm:py-5'
                : 'px-3 py-2.5 min-[390px]:px-3.5 sm:px-5 sm:py-4'
            }`}
          >
            {rightSlotBadge && (
              <div className="mb-1 flex items-center justify-end">{rightSlotBadge}</div>
            )}

            <div
              className={`flex min-w-0 items-center gap-1.5 min-[390px]:gap-2 sm:gap-3 ${
                isCenteredPrompt ? 'justify-center' : ''
              }`}
            >
              {canSpeak && (
                <button
                  type="button"
                  onClick={() => onSpeak?.('normal')}
                  aria-label="Posłuchaj wymowy"
                  className={`${
                    isCompactHeroWord
                      ? 'w-8 h-8 sm:w-11 sm:h-11'
                      : 'w-8 h-8 sm:w-10 sm:h-10'
                  } rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    speakingRate === 'normal'
                      ? 'bg-[#15803D]/15 text-[#15803D] dark:text-[#34D399]'
                      : isLegendaryMode
                      ? 'text-[#C2621A] hover:bg-[#C2621A]/12'
                      : 'text-[#0284C7] hover:bg-[#0284C7]/10 dark:text-[#38BDF8] dark:hover:bg-[#38BDF8]/12'
                  }`}
                >
                  <Volume2
                    className={`${
                      isCompactHeroWord ? 'w-5 h-5 sm:w-7 sm:h-7' : 'w-5 h-5 sm:w-6 sm:h-6'
                    } ${speakingRate === 'normal' ? 'animate-pulse' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              )}

              <div className="min-w-0 flex-1 max-w-full">
                {children ? (
                  children
                ) : phrase ? (
                  <p
                    className={`min-w-0 max-w-full font-display font-extrabold leading-snug ${phraseSizeClass} ${
                      isCenteredPrompt
                        ? 'flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-center'
                        : 'text-left'
                    } ${
                      isLegendaryMode ? 'text-[#2A190B]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
                    }`}
                  >
                    {canShowHint ? (
                      <button
                        type="button"
                        data-testid="speech-word-hint-trigger"
                        aria-expanded={showHint}
                        onClick={() => setShowHint((prev) => !prev)}
                        className={`min-w-0 max-w-full break-words [overflow-wrap:anywhere] ${
                          isCenteredPrompt ? 'text-center' : 'text-left'
                        } cursor-pointer rounded-md px-0.5 transition-colors underline decoration-dotted decoration-2 underline-offset-[5px] ${
                          isLegendaryMode
                            ? 'decoration-[#C2621A]/75 hover:bg-[#EFE1C6]/70'
                            : 'decoration-[#0284C7]/75 dark:decoration-[#38BDF8]/75 hover:bg-[#E0F2FE]/60 dark:hover:bg-[#0C4A6E]/30'
                        }`}
                      >
                        {phrase}
                      </button>
                    ) : (
                      <span
                        className={`min-w-0 max-w-full break-words [overflow-wrap:anywhere] ${
                          dottedUnderline
                            ? isLegendaryMode
                              ? 'underline decoration-dotted decoration-2 underline-offset-[5px] decoration-[#C2621A]/65'
                              : 'underline decoration-dotted decoration-2 underline-offset-[5px] decoration-[#A38F73] dark:decoration-[#7E6C55]'
                            : ''
                        }`}
                      >
                        {phrase}
                      </span>
                    )}
                    {visualEmoji ? (
                      <span
                        className={`${emojiSizeClass} leading-none shrink-0 select-none opacity-95`}
                        aria-hidden="true"
                      >
                        {visualEmoji}
                      </span>
                    ) : null}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Calm secondary pronunciation helpers placed neatly OUTSIDE the bubble */}
        {showHelperRow && (
          <div
            className={`mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 ${
              isCenteredPrompt ? 'justify-center' : 'pl-1'
            }`}
          >
            {canSpeak && (
              <button
                type="button"
                onClick={() => onSpeak?.('slow')}
                aria-label="Posłuchaj wolniej (0,6×)"
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-[11px] sm:text-xs font-bold cursor-pointer transition-colors ${
                  speakingRate === 'slow'
                    ? 'bg-[#15803D]/12 text-[#15803D] dark:text-[#34D399]'
                    : isLegendaryMode
                    ? 'text-[#7C2D12] hover:bg-[#EFE1C6]'
                    : 'text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#EFE6D5] dark:hover:bg-[#221C17]'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 15c0-4 3.2-7 7.5-7s7.5 3 7.5 7H4z" />
                  <path d="M19 14c1.8 0 3-.9 3-2.2 0-1.1-.9-1.8-2-1.8-.9 0-1.5.5-1.8 1.2" />
                  <path d="M7.5 15v3" />
                  <path d="M15.5 15v3" />
                  <path d="M2.5 15H4" />
                </svg>
                <span>{speakingRate === 'slow' ? 'Wolno...' : 'Wolniej'}</span>
              </button>
            )}

            {canShowHint && (
              <button
                type="button"
                data-testid="speech-hint-btn"
                aria-expanded={showHint}
                onClick={() => setShowHint((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] sm:text-xs font-extrabold cursor-pointer transition-colors ${
                  showHint
                    ? 'bg-[#0284C7] text-white'
                    : isLegendaryMode
                    ? 'text-[#9A481B] bg-[#EFE1C6]/80 hover:bg-[#EFE1C6]'
                    : 'text-[#0369A1] dark:text-[#7DD3FC] bg-[#E0F2FE] dark:bg-[#0C4A6E]/45 hover:bg-[#BAE6FD]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{showHint ? 'Ukryj znaczenie' : 'Podpowiedź'}</span>
              </button>
            )}

            {phoneticHint && !hideAudio && (
              <span
                className={`text-[11px] sm:text-xs font-medium ${
                  isLegendaryMode ? 'text-[#8C5B30]' : 'text-[#8E7E69] dark:text-[#A89B87]'
                }`}
              >
                {phoneticHint.startsWith('[') ? phoneticHint : `[${phoneticHint}]`}
              </span>
            )}
          </div>
        )}

        {canShowHint && showHint && (
          <div
            data-testid="speech-word-hint-box"
            role="note"
            className="mt-2 rounded-xl border border-[#0284C7]/40 bg-[#E0F2FE]/90 dark:bg-[#0C2E42] px-3 py-2 text-xs sm:text-sm font-semibold text-[#0C4A6E] dark:text-[#E0F2FE] leading-snug animate-dune-card-enter"
          >
            {hintText}
          </div>
        )}
      </div>
    </div>
  );
};
