import React from 'react';
import {
  CharacterId,
  CharacterMood,
  getCharacterAriaMoodLabel,
  getCharacterDisplayName,
} from '../utils/characterLogic';

interface AnimatedCharacterSvgProps {
  character: CharacterId;
  mood: CharacterMood;
  isLegendary?: boolean;
  className?: string;
}

const DARK_INK = '#2B241D';

function getWrapperMotionClass(mood: CharacterMood): string {
  switch (mood) {
    case 'speaking':
      return 'animate-char-speak';
    case 'happy':
      return 'animate-char-happy';
    case 'sad':
      return 'animate-char-sad';
    case 'thinking':
      return '';
    case 'reading':
    case 'idle':
    default:
      return 'animate-char-breathe';
  }
}

const MiniBook: React.FC<{ x?: number; y?: number }> = ({ x = 64, y = 71 }) => (
  <g transform={`translate(${x}, ${y}) rotate(-7)`}>
    <rect x="0" y="2" width="24" height="17" rx="3" fill="#B45309" />
    <rect x="2" y="3.5" width="9.5" height="13.5" rx="1.5" fill="#FFFDF7" />
    <rect x="12.5" y="3.5" width="9.5" height="13.5" rx="1.5" fill="#F2EAD9" />
    <rect x="11.4" y="3" width="1.2" height="14.5" fill="#9A481B" />
    <rect x="14.5" y="15" width="1.8" height="5" rx="0.4" fill="#22A559" />
    <rect x="16.3" y="15" width="1.8" height="5" rx="0.4" fill="#FFFFFF" />
    <rect x="18.1" y="15" width="1.8" height="5" rx="0.4" fill="#E11D48" />
    <path d="M4.5 7.5H9M4.5 10.5H8.5M14.8 7.5H19.2M14.8 10.5H18.2" stroke="#B6A68E" strokeWidth="1.2" strokeLinecap="round" />
  </g>
);

const MoodOverlayCues: React.FC<{ mood: CharacterMood }> = ({ mood }) => {
  if (mood === 'thinking') {
    return (
      <g className="animate-char-float-cue" aria-hidden="true">
        <circle cx="96" cy="22" r="9.5" fill="#FFFDF7" stroke="#E0A86D" strokeWidth="1.5" />
        <text
          x="96"
          y="26.5"
          textAnchor="middle"
          fill="#C2621A"
          fontSize="12.5"
          fontWeight="800"
          fontFamily="Outfit, sans-serif"
        >
          ?
        </text>
        <circle cx="85" cy="33" r="2.2" fill="#E0A86D" />
      </g>
    );
  }
  if (mood === 'speaking') {
    return (
      <g className="animate-char-float-cue" aria-hidden="true">
        <path
          d="M95 40C101 44 101 51 95 55"
          stroke="#1CB0F6"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M102 35C109 41 109 54 102 60"
          stroke="#7DD3FC"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (mood === 'happy') {
    return (
      <g className="animate-char-float-cue" aria-hidden="true">
        <path d="M96 19L98.4 13.5L100.8 19L106.5 21.4L100.8 23.8L98.4 29.3L96 23.8L90.5 21.4Z" fill="#FFC800" />
        <path d="M19 37L21 32.5L23 37L27.5 39L23 41L21 45.5L19 41L14.5 39Z" fill="#1CB0F6" />
      </g>
    );
  }
  if (mood === 'sad') {
    return (
      <g className="animate-char-float-cue" aria-hidden="true">
        <path
          d="M92 26C92 26 97 32 97 35.5C97 38.2 94.8 40.3 92 40.3C89.2 40.3 87 38.2 87 35.5C87 32 92 26 92 26Z"
          fill="#60C5F8"
        />
        <ellipse cx="90.3" cy="34.5" rx="1" ry="1.8" fill="#FFFFFF" fillOpacity="0.7" />
      </g>
    );
  }
  return null;
};

const LegendaryCrown: React.FC<{ yOffset?: number }> = ({ yOffset = 0 }) => (
  <g transform={`translate(0, ${yOffset})`}>
    <path d="M46 18L48.5 7L55.5 13.5L60 4L64.5 13.5L71.5 7L74 18Z" fill="#FBBF24" />
    <path d="M60 4L64.5 13.5L71.5 7L74 18H60Z" fill="#F59E0B" />
    <rect x="45.5" y="16" width="29" height="4.2" rx="2" fill="#D97706" />
    <circle cx="60" cy="12" r="1.9" fill="#38BDF8" />
  </g>
);

const ExpressiveEyes: React.FC<{
  mood: CharacterMood;
  eyeColor?: string;
  leftX?: number;
  rightX?: number;
  y?: number;
  browColor?: string;
  cheekColor?: string;
  cheekOpacity?: number;
  showWhites?: boolean;
}> = ({
  mood,
  eyeColor = DARK_INK,
  leftX = 51.5,
  rightX = 68.5,
  y = 39.5,
  browColor,
  cheekColor = '#F28B82',
  cheekOpacity = 0.24,
  showWhites = false,
}) => {
  const isHappy = mood === 'happy';
  const isSad = mood === 'sad';
  const isThinking = mood === 'thinking';
  const isReading = mood === 'reading';
  const lookDx = isThinking ? 1.2 : isReading ? 0.5 : 0;
  const lookDy = isThinking ? -1.1 : isReading ? 1 : 0;

  return (
    <g>
      {cheekOpacity > 0 && (
        <>
          <ellipse cx={leftX - 5.2} cy={y + 6.5} rx="3.8" ry="2.2" fill={cheekColor} fillOpacity={cheekOpacity} />
          <ellipse cx={rightX + 5.2} cy={y + 6.5} rx="3.8" ry="2.2" fill={cheekColor} fillOpacity={cheekOpacity} />
        </>
      )}

      {isHappy ? (
        <>
          <path
            d={`M${leftX - 4} ${y + 1.2}Q${leftX} ${y - 4.2} ${leftX + 4} ${y + 1.2}`}
            stroke={eyeColor}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d={`M${rightX - 4} ${y + 1.2}Q${rightX} ${y - 4.2} ${rightX + 4} ${y + 1.2}`}
            stroke={eyeColor}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <g className={isThinking || isSad ? '' : 'animate-char-blink'}>
          {showWhites && (
            <>
              <ellipse cx={leftX} cy={y} rx="4.2" ry="4.6" fill="#FFFFFF" />
              <ellipse cx={rightX} cy={y} rx="4.2" ry="4.6" fill="#FFFFFF" />
            </>
          )}
          <ellipse
            cx={leftX + lookDx}
            cy={y + lookDy}
            rx={showWhites ? 2.2 : 2.5}
            ry={showWhites ? 2.5 : 3.2}
            fill={eyeColor}
          />
          <ellipse
            cx={rightX + lookDx}
            cy={y + lookDy}
            rx={showWhites ? 2.2 : 2.5}
            ry={showWhites ? 2.5 : 3.2}
            fill={eyeColor}
          />
          <circle cx={leftX + lookDx - 0.8} cy={y + lookDy - 1.1} r="0.9" fill="#FFFFFF" fillOpacity="0.95" />
          <circle cx={rightX + lookDx - 0.8} cy={y + lookDy - 1.1} r="0.9" fill="#FFFFFF" fillOpacity="0.95" />
        </g>
      )}

      {browColor && (
        isSad ? (
          <>
            <path d={`M${leftX - 4.5} ${y - 5.2}L${leftX + 3.5} ${y - 7.5}`} stroke={browColor} strokeWidth="2.1" strokeLinecap="round" />
            <path d={`M${rightX - 3.5} ${y - 7.5}L${rightX + 4.5} ${y - 5.2}`} stroke={browColor} strokeWidth="2.1" strokeLinecap="round" />
          </>
        ) : isThinking ? (
          <>
            <path d={`M${leftX - 4.5} ${y - 6.8}L${leftX + 3.5} ${y - 6.2}`} stroke={browColor} strokeWidth="2.1" strokeLinecap="round" />
            <path d={`M${rightX - 3.5} ${y - 8.4}L${rightX + 4.5} ${y - 6.5}`} stroke={browColor} strokeWidth="2.1" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d={`M${leftX - 4} ${y - 6.8}Q${leftX} ${y - 8.4} ${leftX + 3.8} ${y - 6.6}`} stroke={browColor} strokeWidth="1.9" strokeLinecap="round" />
            <path d={`M${rightX - 3.8} ${y - 6.6}Q${rightX} ${y - 8.4} ${rightX + 4} ${y - 6.8}`} stroke={browColor} strokeWidth="1.9" strokeLinecap="round" />
          </>
        )
      )}
    </g>
  );
};

const ExpressiveMouth: React.FC<{
  mood: CharacterMood;
  x?: number;
  y?: number;
  lineColor?: string;
  openFill?: string;
}> = ({
  mood,
  x = 60,
  y = 49.5,
  lineColor = '#7C4331',
  openFill = '#C24141',
}) => {
  if (mood === 'happy') {
    return (
      <g>
        <path d={`M${x - 6} ${y - 1.5}Q${x} ${y + 6.8} ${x + 6} ${y - 1.5}Z`} fill={openFill} />
        <path d={`M${x - 3.8} ${y + 1.8}Q${x} ${y + 4.2} ${x + 3.8} ${y + 1.8}`} fill="#F48B8B" />
      </g>
    );
  }
  if (mood === 'speaking') {
    return <ellipse cx={x} cy={y + 0.6} rx="3.4" ry="2.9" fill={openFill} />;
  }
  if (mood === 'sad') {
    return <path d={`M${x - 4.5} ${y + 2}Q${x} ${y - 2} ${x + 4.5} ${y + 2}`} stroke={lineColor} strokeWidth="2.1" strokeLinecap="round" />;
  }
  if (mood === 'thinking') {
    return <path d={`M${x - 3.8} ${y + 0.5}L${x + 3.8} ${y - 0.5}`} stroke={lineColor} strokeWidth="2.1" strokeLinecap="round" />;
  }
  return <path d={`M${x - 4.8} ${y - 0.5}Q${x} ${y + 3.8} ${x + 5.2} ${y - 0.5}`} stroke={lineColor} strokeWidth="2.1" strokeLinecap="round" />;
};


/**
 * 1. Sowa Valeria (valeria) — Plump starry-indigo owl astronomer with ear tufts, cream scalloped belly & gold glasses.
 */
const ValeriaCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Tail feathers */}
      <path d="M46 92L38 103L49 101L55 107L60 101L65 107L71 101L82 103L74 92Z" fill="#273C75" />

      {/* Plump borderless pear owl body */}
      <path d="M32 54C32 24 44 17 60 17C76 17 88 24 88 54L91 79C91 96 77 104 60 104C43 104 29 96 29 79Z" fill="#3C4E8C" />
      <path d="M62 18C76 20 87 28 88 54L91 79C91 96 77 104 60 104C73 96 77 77 75 56C73 38 69 24 62 18Z" fill="#2E3D70" fillOpacity="0.45" />

      {/* Fluffy cream scalloped chest */}
      <path d="M40 60C40 53 80 53 80 60C83 78 75 97 60 99C45 97 37 78 40 60Z" fill="#F8F3E8" />
      <path d="M49 71Q53 75 57 71Q60 75 63 71Q67 75 71 71" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M46 80Q51 84 56 80Q60 84 64 80Q69 84 74 80" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" fill="none" />

      {/* Owl Wings */}
      <g className="animate-dune-wing">
        <path
          d={
            isHappy
              ? 'M33 60C16 48 11 35 19 29C25 25 32 39 36 56Z'
              : 'M32 58C20 62 17 77 24 87C29 90 35 80 35 66Z'
          }
          fill="#2B396A"
        />
      </g>
      <g className="animate-dune-wing">
        <path
          d={
            isHappy
              ? 'M87 60C104 48 109 35 101 29C95 25 88 39 84 56Z'
              : isThinking
                ? 'M86 58C96 47 96 31 87 24C82 21 77 30 81 40C84 48 83 54 81 60Z'
                : 'M88 58C100 62 103 77 96 87C91 90 85 80 85 66Z'
          }
          fill="#24315B"
        />
      </g>

      {/* Cozy warm terracotta scarf */}
      <path d="M35 55C45 64 75 64 85 55L84 62C74 70 46 70 36 62Z" fill="#C96A2A" />
      <path d="M66 61L76 78L68 81L60 63Z" fill="#B2561C" className="animate-dune-scarf" />

      {/* Cute little golden owl feet */}
      <ellipse cx="48" cy="103" rx="7.5" ry="4" fill="#F59E0B" />
      <ellipse cx="72" cy="103" rx="7.5" ry="4" fill="#F59E0B" />

      {isReading && <MiniBook x={61} y={71} />}

      {/* Owl Head Group */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        {/* Cute feather ear tufts */}
        <path d="M36 28L30 13L47 21Z" fill="#3C4E8C" />
        <path d="M84 28L90 13L73 21Z" fill="#2E3D70" />
        <path d="M36 25L33 17L43 22Z" fill="#7E8EC2" />
        <path d="M84 25L87 17L77 22Z" fill="#7E8EC2" />

        {/* Heart-shaped cream facial disc */}
        <path d="M38 39C38 28 48 25 60 31C72 25 82 28 82 39C82 51 72 56 60 56C48 56 38 51 38 39Z" fill="#F8F3E8" />

        {isLegendary && <LegendaryCrown yOffset={-1} />}

        {/* Delicate gold round glasses */}
        <circle cx="49.5" cy="39" r="7.4" fill="#FFFFFF" fillOpacity="0.32" stroke="#D97706" strokeWidth="1.9" />
        <circle cx="70.5" cy="39" r="7.4" fill="#FFFFFF" fillOpacity="0.32" stroke="#D97706" strokeWidth="1.9" />
        <path d="M56.9 39Q60 37.5 63.1 39" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />

        <ExpressiveEyes mood={mood} eyeColor="#1E3A8A" leftX={49.5} rightX={70.5} y={39.2} browColor="#2B396A" cheekOpacity={0.28} />

        {/* Tiny golden beak */}
        <path
          d={isSpeaking ? 'M55.5 44.5Q60 43.2 64.5 44.5Q62.5 52 60 54.5Q57.5 52 55.5 44.5Z' : 'M56 44.5Q60 43.4 64 44.5Q62.2 49.5 60 51.5Q57.8 49.5 56 44.5Z'}
          fill="#F59E0B"
        />
      </g>
    </g>
  );
};

/**
 * 2. Miś Bruno (orso) — Borderless, organic, pear-shaped bear with quirky calm half-lidded eyes,
 * folded cozy arms, warm snout & sky-blue knit scarf (inspired directly by modern Duolingo character craft!).
 */
const OrsoCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSad = mood === 'sad';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Cute little tail peeking out on the left hip */}
      <circle cx="30" cy="87" r="6.5" fill="#7D4C2D" />

      {/* Organic rounded pear-shaped bear body + head silhouette (seamless, zero black borders!) */}
      <path
        d="M36 42C36 22 45 14 60 14C75 14 84 22 84 42L91 79C93 96 81 104 60 104C39 104 27 96 29 79Z"
        fill="#8E5835"
      />
      {/* Gentle tonal shading on right side */}
      <path
        d="M62 14C75 15 84 23 84 42L91 79C93 96 81 104 60 104C71 97 76 80 73 56C71 39 68 23 62 14Z"
        fill="#7C4B2C"
        fillOpacity="0.45"
      />

      {/* Tiny cute rounded ears */}
      <circle cx="42" cy="18" r="5.5" fill="#8E5835" />
      <circle cx="78" cy="18" r="5.5" fill="#7C4B2C" />
      <circle cx="42" cy="18.2" r="2.6" fill="#C99666" />
      <circle cx="78" cy="18.2" r="2.6" fill="#C99666" />

      {isLegendary && <LegendaryCrown yOffset={-3} />}

      {/* Warm vertical almond bear muzzle (iconic modern shape!) */}
      <rect x="52.5" y="34" width="15" height="22" rx="7.5" fill="#DDA76A" />
      <ellipse cx="60" cy="36.5" rx="6.2" ry="3.8" fill="#2A1F18" />
      <ellipse cx="58" cy="35.3" rx="1.8" ry="0.9" fill="#FFFFFF" fillOpacity="0.4" />

      {/* Quirky expressive bear eyes right next to snout */}
      {isHappy ? (
        <>
          <path d="M46 31.5Q50 26.5 54 31.5" stroke="#2A1F18" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M66 31.5Q70 26.5 74 31.5" stroke="#2A1F18" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : isSad ? (
        <>
          <circle cx="50" cy="31.5" r="3.4" fill="#FFFFFF" />
          <circle cx="70" cy="31.5" r="3.4" fill="#FFFFFF" />
          <circle cx="50.4" cy="32.2" r="1.8" fill="#2A1F18" />
          <circle cx="69.6" cy="32.2" r="1.8" fill="#2A1F18" />
          <path d="M46 26.8L54 29.2" stroke="#5E361E" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M74 26.8L66 29.2" stroke="#5E361E" strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : (
        <g className={isThinking ? '' : 'animate-char-blink'}>
          <circle cx="50.5" cy="31.5" r="3.5" fill="#FFFFFF" />
          <circle cx="69.5" cy="31.5" r="3.5" fill="#FFFFFF" />
          <circle cx={isThinking ? 51.6 : 50.8} cy={isThinking ? 30.8 : isReading ? 32.5 : 31.8} r="1.8" fill="#2A1F18" />
          <circle cx={isThinking ? 70.6 : 69.8} cy={isThinking ? 30.8 : isReading ? 32.5 : 31.8} r="1.8" fill="#2A1F18" />
          {/* Charming half-lidded flat top brow — signature calm personality */}
          <path d="M46.5 29.5H54.5V31.3H46.5Z" fill="#8E5835" />
          <path d="M65.5 29.5H73.5V31.3H65.5Z" fill="#8E5835" />
        </g>
      )}

      {/* Bear Mouth on muzzle */}
      {isHappy ? (
        <path d="M54 45.5Q60 53 66 45.5Z" fill="#B8403A" />
      ) : isSpeaking ? (
        <ellipse cx="60" cy="46.5" rx="3.4" ry="3.1" fill="#B8403A" />
      ) : isSad ? (
        <path d="M55.5 48Q60 44.2 64.5 48" stroke="#5A341C" strokeWidth="2.2" strokeLinecap="round" />
      ) : isThinking ? (
        <path d="M56 46.5H64" stroke="#5A341C" strokeWidth="2.1" strokeLinecap="round" />
      ) : (
        <path d="M55.5 45.5Q60 48.2 64.5 45.5" stroke="#5A341C" strokeWidth="2" strokeLinecap="round" />
      )}

      {/* Bright sky-teal explorer scarf wrapping effortlessly around neck */}
      <path d="M31 53C42 64 78 64 89 53L90 61C77 72 43 72 30 61Z" fill="#1CD8F3" />
      <path d="M31 58C43 68 77 68 89 58L90 61C77 72 43 72 30 61Z" fill="#0CB4D1" />
      <path d="M67 61L77 80L68 83L59 64Z" fill="#0CB4D1" className="animate-dune-scarf" />

      {/* Warm bear arms — cozy folded pose when idle! */}
      {isHappy ? (
        <>
          <path d="M34 65C18 55 15 41 24 35C31 31 37 44 38 60Z" fill="#7C4B2C" />
          <path d="M86 65C102 55 105 41 96 35C89 31 83 44 82 60Z" fill="#7C4B2C" />
          <circle cx="24.5" cy="38.5" r="4.5" fill="#DDA76A" fillOpacity="0.85" />
          <circle cx="95.5" cy="38.5" r="4.5" fill="#DDA76A" fillOpacity="0.85" />
        </>
      ) : isSpeaking ? (
        <>
          <path d="M33 67C23 73 24 85 33 88C39 90 42 82 39 73Z" fill="#7C4B2C" />
          <path d="M85 65C97 59 102 47 95 42C89 38 83 48 80 59Z" fill="#7C4B2C" />
          <circle cx="94" cy="45" r="4" fill="#DDA76A" fillOpacity="0.85" />
        </>
      ) : isThinking ? (
        <>
          <path d="M33 67C23 73 24 85 33 88C39 90 42 82 39 73Z" fill="#7C4B2C" />
          <g className="animate-char-scratch">
            <path d="M85 64C96 55 96 37 86 27C82 23 76 29 79 37C83 46 80 56 76 62Z" fill="#7C4B2C" />
            <circle cx="84.5" cy="28" r="4.5" fill="#DDA76A" fillOpacity="0.85" />
          </g>
        </>
      ) : isSad ? (
        <>
          <path d="M34 69C23 76 25 89 34 91C40 92 42 84 40 75Z" fill="#7C4B2C" />
          <path d="M86 69C97 76 95 89 86 91C80 92 78 84 80 75Z" fill="#7C4B2C" />
        </>
      ) : (
        <g>
          {/* Classic cozy crossed arms */}
          <path d="M31 66C24 72 28 84 42 84L68 81C72 80 72 72 67 71L45 73C41 73 39 70 40 66Z" fill="#7C4B2C" />
          <path d="M89 66C96 72 92 84 78 84L53 81C49 80 49 72 54 71L75 73C79 73 81 70 80 66Z" fill="#84502F" />
          <path d="M41 77C51 74 63 75 72 79" stroke="#6B3F24" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.55" />
        </g>
      )}

      {isReading && <MiniBook x={62} y={71} />}

      {/* Rounded cute seated/standing paws with warm paw pads */}
      <ellipse cx="45" cy="100" rx="6.8" ry="8.5" transform="rotate(-12 45 100)" fill="#7C4B2C" />
      <ellipse cx="75" cy="100" rx="6.8" ry="8.5" transform="rotate(12 75 100)" fill="#7C4B2C" />
      <ellipse cx="44" cy="101.5" rx="3.8" ry="4.5" transform="rotate(-12 44 101.5)" fill="#DDA76A" />
      <ellipse cx="76" cy="101.5" rx="3.8" ry="4.5" transform="rotate(12 76 101.5)" fill="#DDA76A" />
    </g>
  );
};

/**
 * 3. Królik Sofia (sofia) — Plush cream bunny navigator with long rosy-lined ears, cotton tail & crimson scarf.
 */
const SofiaCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSad = mood === 'sad';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Fluffy cotton tail */}
      <circle cx="30" cy="89" r="7.5" fill="#F2E8D8" stroke="#D8C8AE" strokeWidth="1.2" />

      {/* Plump cream pear body */}
      <path
        d="M36 66C36 55 84 55 84 66L88 85C90 98 78 104 60 104C42 104 30 98 32 85Z"
        fill="#FBF5EA"
        stroke="#D8C8AE"
        strokeWidth="1.2"
      />
      <path
        d="M64 56C76 58 84 64 86 74L88 85C90 98 78 104 60 104C70 97 75 81 73 66Z"
        fill="#EDE1CD"
        fillOpacity="0.6"
      />
      {/* Warm soft belly patch */}
      <ellipse cx="60" cy="84" rx="18" ry="16" fill="#FFFFFF" fillOpacity="0.92" />

      {/* Crimson scarf + dangling tail */}
      <path d="M40 60C49 67 71 67 80 60L78 69C68 74 52 74 42 69Z" fill="#DC3B36" />
      <path d="M68 65L76 66L79 81L71 83L68 71Z" fill="#B91C1C" />
      <path d="M70 76L77.5 74.5" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />

      {/* Bunny paws */}
      {isHappy ? (
        <>
          <path d="M35 67C22 57 18 42 25 36C31 32 37 46 39 62Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
          <path d="M85 67C98 57 102 42 95 36C89 32 83 46 81 62Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
          <circle cx="25.5" cy="39" r="3.4" fill="#F4A6B8" />
          <circle cx="94.5" cy="39" r="3.4" fill="#F4A6B8" />
        </>
      ) : isThinking ? (
        <>
          <path d="M35 68C25 72 24 85 31 89C36 92 40 83 39 73Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
          <g className="animate-char-scratch">
            <path d="M84 65C95 56 96 38 86 28C82 24 76 30 79 38C83 47 80 57 76 63Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
            <circle cx="84.5" cy="29" r="3.5" fill="#F4A6B8" />
          </g>
        </>
      ) : isSpeaking ? (
        <>
          <path d="M35 68C25 74 26 86 34 89C39 91 42 83 40 74Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
          <path d="M85 66C97 60 101 49 95 44C90 40 84 48 80 59Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
        </>
      ) : isSad ? (
        <>
          <path d="M35 70C25 77 27 89 35 91C41 92 43 84 41 75Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
          <path d="M85 70C95 77 93 89 85 91C79 92 77 84 79 75Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
        </>
      ) : (
        <>
          <path d="M35 67C25 73 26 86 34 89C39 91 42 83 40 74Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
          <path d="M85 67C95 73 94 86 86 89C81 91 78 83 80 74Z" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.1" />
        </>
      )}

      {isReading && <MiniBook x={62} y={71} />}

      {/* Big bunny feet */}
      <ellipse cx="45" cy="101.5" rx="9" ry="5.2" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.2" />
      <ellipse cx="75" cy="101.5" rx="9" ry="5.2" fill="#FBF5EA" stroke="#D8C8AE" strokeWidth="1.2" />
      <ellipse cx="44" cy="102" rx="4.5" ry="2.6" fill="#F6B8C6" />
      <ellipse cx="76" cy="102" rx="4.5" ry="2.6" fill="#F6B8C6" />

      {/* Head with tall bunny ears */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        {/* Left tall ear */}
        <path
          d="M44 28C37 15 31 5 39 3C46 1 50 13 51 27Z"
          fill="#FBF5EA"
          stroke="#D8C8AE"
          strokeWidth="1.2"
        />
        <path d="M45 24C40 15 37 8 41 7C44 6 47 14 48 23Z" fill="#F4A6B8" />
        {/* Right slightly tilted ear */}
        <path
          d="M76 28C83 15 91 7 84 4C77 2 71 13 69 27Z"
          fill="#FBF5EA"
          stroke="#D8C8AE"
          strokeWidth="1.2"
        />
        <path d="M75 24C80 15 84 9 81 8C77 7 74 14 72 23Z" fill="#F4A6B8" />

        {/* Soft rounded bunny head */}
        <ellipse
          cx="60"
          cy="41.5"
          rx="22"
          ry="18.5"
          fill="#FBF5EA"
          stroke="#D8C8AE"
          strokeWidth="1.2"
        />
        <path d="M75 28C81 34 83 43 79 51C75 56 68 59 62 60C72 54 78 42 75 28Z" fill="#EDE1CD" fillOpacity="0.55" />

        {/* Little forehead tuft */}
        <path d="M55 24C57 19 63 19 65 24C62 23 58 23 55 24Z" fill="#FBF5EA" />

        {/* Rosy white cheeks / muzzle */}
        <ellipse cx="60" cy="49.5" rx="11.5" ry="7.2" fill="#FFFFFF" />
        <ellipse cx="44.5" cy="46.5" rx="4.2" ry="2.6" fill="#F4A6B8" fillOpacity="0.55" />
        <ellipse cx="75.5" cy="46.5" rx="4.2" ry="2.6" fill="#F4A6B8" fillOpacity="0.55" />

        {isLegendary && <LegendaryCrown yOffset={-1} />}

        <ExpressiveEyes mood={mood} leftX={51} rightX={69} y={39.5} browColor="#6B5344" cheekOpacity={0} />

        {/* Tiny pink triangle nose */}
        <path d="M56.8 45.2C58.8 44.2 61.2 44.2 63.2 45.2C62.5 47.4 61 48.6 60 48.8C59 48.6 57.5 47.4 56.8 45.2Z" fill="#EC6F8C" />
        {/* Delicate whiskers */}
        <path d="M40 46.5L47.5 47.5M40.5 50.5L47.5 49.5M80 46.5L72.5 47.5M79.5 50.5L72.5 49.5" stroke="#CBB79D" strokeWidth="1.2" strokeLinecap="round" />

        <ExpressiveMouth mood={mood} y={51.5} lineColor="#6B4A3A" openFill="#E0526D" />
      </g>
    </g>
  );
};

/**
 * 4. Bałwan Marco (marco) — Cheerful Italian snowman with twig arms, coal buttons, carrot nose,
 * tricolore scarf & classic top hat (hidden in winter mode so his cozy knit beanie sits on top).
 */
const MarcoCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSad = mood === 'sad';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Twig arms */}
      {isHappy ? (
        <>
          <g>
            <path d="M34 69L19 52L15 44M19 52L13 54M19 52L22 44" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g>
            <path d="M86 69L101 52L105 44M101 52L107 54M101 52L98 44" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </>
      ) : isThinking ? (
        <>
          <path d="M34 70L21 80L17 86M21 80L15 78" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <g className="animate-char-scratch">
            <path d="M85 68L95 49L87 34M95 49L102 47" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </>
      ) : isSpeaking ? (
        <>
          <path d="M34 70L21 82L18 89M21 82L14 82" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M86 68L100 57L105 51M100 57L106 60" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : isSad ? (
        <>
          <path d="M34 72L22 88L20 95M22 88L16 90" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M86 72L98 88L100 95M98 88L104 90" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d="M34 70L20 80L15 84M20 80L14 77" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M86 70L100 80L105 84M100 80L106 77" stroke="#6B4226" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {/* Plump lower snowball body */}
      <ellipse
        cx="60"
        cy="82"
        rx="28"
        ry="23.5"
        fill="#FFFFFF"
        stroke="#94B5CE"
        strokeWidth="1.6"
      />
      {/* Cool sky-blue snow shadow */}
      <path
        d="M66 60C80 63 88 73 88 83C88 96 76 105 60 105C71 100 77 88 76 74C75 68 71 63 66 60Z"
        fill="#DCECF8"
        fillOpacity="0.88"
      />
      <ellipse cx="47" cy="75" rx="7" ry="4.5" transform="rotate(-20 47 75)" fill="#FFFFFF" />

      {/* Three glossy coal buttons */}
      <circle cx="60" cy="77" r="3.4" fill="#1E293B" />
      <circle cx="59" cy="76" r="1" fill="#64748B" />
      <circle cx="60" cy="87.5" r="3.4" fill="#1E293B" />
      <circle cx="59" cy="86.5" r="1" fill="#64748B" />
      <circle cx="60" cy="97.5" r="3.1" fill="#1E293B" />

      {/* Italian tricolore scarf */}
      <path d="M38 56C47 64 73 64 82 56L80 66C70 72 50 72 40 66Z" fill="#DC2626" />
      <path d="M40 61C49 67 71 67 80 61L79 64.5C70 69.5 50 69.5 41 64.5Z" fill="#F8FAFC" />
      <path d="M41 64C50 69 70 69 79 64L78.5 66.8C69.5 71.2 50.5 71.2 41.5 66.8Z" fill="#16A34A" />
      {/* Scarf tail hanging down */}
      <path d="M68 64L77 62.5L80 82L71 84Z" fill="#DC2626" />
      <rect x="70.2" y="75.5" width="9" height="3.2" transform="rotate(-8 70.2 75.5)" fill="#F8FAFC" />
      <rect x="70.8" y="79" width="8.8" height="3.2" transform="rotate(-8 70.8 79)" fill="#16A34A" />

      {isReading && <MiniBook x={62} y={71} />}

      {/* Snowman head */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <ellipse
          cx="60"
          cy="40"
          rx="21.5"
          ry="19"
          fill="#FFFFFF"
          stroke="#94B5CE"
          strokeWidth="1.6"
        />
        <path
          d="M71 25C79 30 82 40 78 49C74 55 67 59 60 59C70 53 76 40 71 25Z"
          fill="#DCECF8"
          fillOpacity="0.82"
        />

        {/* Classic dapper top hat (hidden in winter mode when knit beanie replaces it) */}
        <g className="winter-hide">
          <ellipse cx="60" cy="23.5" rx="22" ry="4.5" fill="#1E293B" />
          <path d="M45 22L47 7C47 5.5 52 4.5 60 4.5C68 4.5 73 5.5 73 7L75 22Z" fill="#1F2937" />
          <rect x="45.8" y="17.5" width="28.4" height="4.2" rx="1" fill="#DC2626" />
          <path d="M49 8.5C51 12 51 15 50 17" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {isLegendary && <LegendaryCrown yOffset={-1} />}

        {/* Rosy chilly cheeks */}
        <ellipse cx="45.5" cy="45" rx="4.5" ry="2.8" fill="#FDA4AF" fillOpacity="0.6" />
        <ellipse cx="74.5" cy="45" rx="4.5" ry="2.8" fill="#FDA4AF" fillOpacity="0.6" />

        <ExpressiveEyes mood={mood} leftX={51.5} rightX={68.5} y={37.5} browColor="#1E293B" cheekOpacity={0} />

        {/* Classic orange carrot nose */}
        <path
          d="M58.5 40.5C60.5 39.2 63.5 40.8 72.5 43.8C73.4 44.1 73.3 45.4 72.3 45.5C63.5 46.2 60 46 58.2 44.6C56.8 43.4 57 41.5 58.5 40.5Z"
          fill="#F97316"
        />
        <path d="M62 41.6L62.2 44.2M66.2 42.8L66.4 44.8" stroke="#C2410C" strokeWidth="1.1" strokeLinecap="round" />

        {/* Coal-pebble smile / expressive mouth */}
        {mood === 'idle' || mood === 'reading' ? (
          <g fill="#1E293B">
            <circle cx="51.5" cy="49.8" r="1.9" />
            <circle cx="55.6" cy="52.2" r="2" />
            <circle cx="60.4" cy="52.9" r="2.1" />
            <circle cx="65.2" cy="52" r="2" />
            <circle cx="69" cy="49.5" r="1.8" />
          </g>
        ) : (
          <ExpressiveMouth mood={mood} y={51.8} lineColor="#1E293B" openFill="#DC2626" />
        )}
      </g>
    </g>
  );
};

/**
 * 5. Panda Bambù — Plush, borderless pear-shaped giant panda with soft charcoal patches & bamboo leaf.
 */
const PandaCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSad = mood === 'sad';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Tiny fluffy tail */}
      <circle cx="31" cy="89" r="6.5" fill="#F2EDE3" />

      {/* Plump pear body */}
      <path d="M35 66C35 55 85 55 85 66L89 83C91 97 79 104 60 104C41 104 29 97 31 83Z" fill="#FAF6EE" />
      <path d="M62 56C76 57 84 62 86 70L89 83C91 97 79 104 60 104C71 97 76 81 73 66Z" fill="#E8E1D3" fillOpacity="0.65" />

      {/* Soft charcoal shoulder fur band */}
      <path d="M34 69C40 59 80 59 86 69C82 78 72 82 60 82C48 82 38 78 34 69Z" fill="#2A303B" />

      {/* Emerald neck collar */}
      <path d="M40 62C49 68 71 68 80 62L77 70C67 74 53 74 43 70Z" fill="#22A559" />

      {/* Arms */}
      {isHappy ? (
        <>
          <path d="M34 69C20 58 16 42 24 36C30 32 37 47 38 63Z" fill="#2A303B" />
          <path d="M86 69C100 58 104 42 96 36C90 32 83 47 82 63Z" fill="#2A303B" />
          <circle cx="24" cy="39" r="3.6" fill="#F5A3B0" />
          <circle cx="96" cy="39" r="3.6" fill="#F5A3B0" />
        </>
      ) : isThinking ? (
        <>
          <path d="M34 69C23 71 21 83 28 89C33 93 38 84 38 73Z" fill="#2A303B" />
          <g className="animate-char-scratch">
            <path d="M83 68C96 58 97 38 87 26C82 22 77 28 80 36C84 46 81 56 77 64Z" fill="#2A303B" />
          </g>
        </>
      ) : isSpeaking ? (
        <>
          <path d="M34 69C23 71 21 83 28 89C33 93 38 84 38 73Z" fill="#2A303B" />
          <path d="M86 69C98 60 103 48 96 42C90 38 84 50 82 65Z" fill="#2A303B" />
        </>
      ) : isSad ? (
        <>
          <path d="M34 70C24 76 24 88 31 92C36 94 40 85 38 75Z" fill="#2A303B" />
          <path d="M86 70C96 76 96 88 89 92C84 94 80 85 82 75Z" fill="#2A303B" />
        </>
      ) : (
        <>
          <path d="M34 69C23 72 22 84 29 89C34 93 39 84 38 73Z" fill="#2A303B" />
          <path d="M86 69C97 72 98 84 91 89C86 93 81 84 82 73Z" fill="#2A303B" />
          <path d="M92 84L98 62" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M96 68C103 65 106 67 103 71C100 72 98 70 96 68Z" fill="#22C55E" />
          <path d="M97 64C92 59 94 55 98 58C99 60 98 62 97 64Z" fill="#16A34A" />
        </>
      )}

      {/* Chunky cute paws */}
      <ellipse cx="44" cy="100" rx="8.5" ry="6.8" fill="#2A303B" />
      <ellipse cx="76" cy="100" rx="8.5" ry="6.8" fill="#2A303B" />
      <ellipse cx="44" cy="101.2" rx="3.8" ry="2.8" fill="#64748B" />
      <ellipse cx="76" cy="101.2" rx="3.8" ry="2.8" fill="#64748B" />

      {isReading && <MiniBook x={63} y={71} />}

      {/* Fluffy Panda Head */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <circle cx="34" cy="23" r="10.5" fill="#2A303B" />
        <circle cx="86" cy="23" r="10.5" fill="#2A303B" />
        <circle cx="35.5" cy="24" r="4.5" fill="#475569" />
        <circle cx="84.5" cy="24" r="4.5" fill="#475569" />

        <path d="M32 41C32 22 44 15 60 15C76 15 88 22 88 41C92 46 90 55 83 59C77 63 69 65 60 65C51 65 43 63 37 59C30 55 28 46 32 41Z" fill="#FAF6EE" />
        <path d="M77 24C85 30 89 40 86 52C83 59 75 63 64 64C76 58 81 44 77 24Z" fill="#E8E1D3" fillOpacity="0.55" />

        {isLegendary ? (
          <LegendaryCrown yOffset={2} />
        ) : (
          <>
            <path d="M60 16C64 9 72 7 75 11C71 15 64 17 60 16Z" fill="#15803D" />
            <path d="M60 16C56 10 49 9 47 13C50 16 56 17 60 16Z" fill="#22C55E" />
          </>
        )}

        {/* Teardrop soft charcoal eye patches */}
        <ellipse cx="46" cy="41.5" rx="9.5" ry="10.5" transform="rotate(-16 46 41.5)" fill="#2A303B" />
        <ellipse cx="74" cy="41.5" rx="9.5" ry="10.5" transform="rotate(16 74 41.5)" fill="#2A303B" />

        <ellipse cx="36.5" cy="51.5" rx="4.2" ry="2.4" fill="#F5A3B0" fillOpacity="0.65" />
        <ellipse cx="83.5" cy="51.5" rx="4.2" ry="2.4" fill="#F5A3B0" fillOpacity="0.65" />

        {isHappy ? (
          <>
            <path d="M42.5 41.5Q46.5 36.2 50.5 41.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M69.5 41.5Q73.5 36.2 77.5 41.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : (
          <g className={isThinking || isSad ? '' : 'animate-char-blink'}>
            <circle cx="46.8" cy="41" r="4.2" fill="#FFFFFF" />
            <circle cx="73.2" cy="41" r="4.2" fill="#FFFFFF" />
            <circle cx={isThinking ? 48 : 47.1} cy={isThinking ? 39.8 : isReading ? 42 : 41} r="2.2" fill="#2A303B" />
            <circle cx={isThinking ? 74.4 : 72.9} cy={isThinking ? 39.8 : isReading ? 42 : 41} r="2.2" fill="#2A303B" />
            <circle cx="48" cy="39.8" r="1" fill="#FFFFFF" />
            <circle cx="74" cy="39.8" r="1" fill="#FFFFFF" />
          </g>
        )}

        {/* Nose & smile */}
        <path d="M55 47C55 44.5 65 44.5 65 47C65 50 61.8 52 60 52C58.2 52 55 50 55 47Z" fill="#2A303B" />
        <ExpressiveMouth mood={mood} y={55.5} lineColor="#2A303B" openFill="#C83E3A" />
      </g>
    </g>
  );
};

/**
 * 6. Owca Rosa (nonna) — Fluffy cloud sheep mentor with violet wool scarf & delicate round glasses.
 */
const NonnaCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Cute little dark hooves */}
      <rect x="44" y="88" width="10" height="17" rx="5" fill="#4B3E4D" />
      <rect x="66" y="88" width="10" height="17" rx="5" fill="#4B3E4D" />

      {/* Fluffy cloud wool body */}
      <circle cx="42" cy="70" r="14" fill="#F8F5FB" stroke="#DDD2EB" strokeWidth="1.4" />
      <circle cx="78" cy="70" r="14" fill="#EFE9F7" stroke="#DDD2EB" strokeWidth="1.4" />
      <circle cx="39" cy="84" r="13" fill="#F8F5FB" stroke="#DDD2EB" strokeWidth="1.4" />
      <circle cx="81" cy="84" r="13" fill="#EFE9F7" stroke="#DDD2EB" strokeWidth="1.4" />
      <circle cx="60" cy="77" r="21" fill="#FFFFFF" />
      <circle cx="52" cy="91" r="12" fill="#FFFFFF" />
      <circle cx="69" cy="91" r="12" fill="#F6F1FC" />

      {/* Warm plum knitted scarf */}
      <path d="M36 56C46 65 74 65 84 56L83 63C73 70 47 70 37 63Z" fill="#7C3AED" />
      <path d="M64 62L75 80L66 83L58 64Z" fill="#5B21B6" className="animate-dune-scarf" />

      {isReading && <MiniBook x={61} y={71} />}

      {/* Fluffy sheep head */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        {/* Floppy soft lavender ears */}
        <ellipse cx="32" cy="41" rx="9" ry="5" transform="rotate(-18 32 41)" fill="#4B3E4D" />
        <ellipse cx="88" cy="41" rx="9" ry="5" transform="rotate(18 88 41)" fill="#4B3E4D" />

        {/* Sheep face */}
        <ellipse cx="60" cy="41.5" rx="19.5" ry="17.5" fill="#F3E5D8" />
        {/* Cloud wool crown tuft */}
        <circle cx="48" cy="24" r="8.5" fill="#FFFFFF" stroke="#DDD2EB" strokeWidth="1.2" />
        <circle cx="60" cy="20.5" r="9.5" fill="#FFFFFF" stroke="#DDD2EB" strokeWidth="1.2" />
        <circle cx="72" cy="24" r="8.5" fill="#F6F1FC" stroke="#DDD2EB" strokeWidth="1.2" />

        {isLegendary && <LegendaryCrown yOffset={-5} />}

        {/* Round granny glasses */}
        <circle cx="51" cy="39.5" r="6.5" fill="#FFFFFF" fillOpacity="0.3" stroke="#64748B" strokeWidth="1.7" />
        <circle cx="69" cy="39.5" r="6.5" fill="#FFFFFF" fillOpacity="0.3" stroke="#64748B" strokeWidth="1.7" />
        <path d="M57.5 39.5H62.5" stroke="#64748B" strokeWidth="1.7" />

        <ExpressiveEyes mood={mood} leftX={51} rightX={69} y={39.5} browColor="#94A3B8" cheekOpacity={0.32} />
        <path d="M57 44.8H63L60 47.6Z" fill="#785A66" />
        <ExpressiveMouth mood={isHappy ? 'happy' : mood} y={50.2} lineColor="#6B4D5A" openFill="#E11D48" />
      </g>
    </g>
  );
};

/**
 * 7. Piesek Luca (luca) — Cheerful golden-caramel puppy with floppy ears, cream muzzle & orange bandana!
 */
const LucaCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Wagging fluffy tail */}
      <path d="M32 84C19 77 16 62 24 55C29 51 33 58 29 67C26 74 28 80 35 81Z" fill="#D98A3C" className="animate-dune-scarf" />

      {/* Plump caramel puppy body */}
      <path d="M37 64C37 52 83 52 83 64L87 86C88 98 76 104 60 104C44 104 32 98 33 86Z" fill="#E59847" />
      <path d="M62 56C75 58 83 63 85 72L87 86C88 98 76 104 60 104C71 97 75 80 72 65Z" fill="#C97C2E" fillOpacity="0.45" />
      <ellipse cx="60" cy="83" rx="15" ry="15" fill="#FFF7EB" />

      {/* Bright orange-red dog bandana */}
      <path d="M37 57L60 73L83 57L82 63L60 78L38 63Z" fill="#EA580C" />
      <path d="M40 56C49 63 71 63 80 56L79 62C70 68 50 68 41 62Z" fill="#DC2626" />

      {/* Cute puppy paws */}
      <ellipse cx="47" cy="102" rx="8.2" ry="4.5" fill="#FFF7EB" />
      <ellipse cx="73" cy="102" rx="8.2" ry="4.5" fill="#FFF7EB" />

      {/* Puppy arms */}
      {isHappy ? (
        <>
          <path d="M36 66C20 55 16 42 24 36C31 32 37 45 38 61Z" fill="#C97C2E" />
          <path d="M84 66C100 55 104 42 96 36C89 32 83 45 82 61Z" fill="#C97C2E" />
        </>
      ) : (
        <>
          <path d="M36 67C25 71 25 83 34 87C40 89 42 80 40 71Z" fill="#C97C2E" />
          <path
            d={
              isSpeaking
                ? 'M84 65C96 59 101 47 94 42C88 38 82 48 80 59Z'
                : 'M84 67C95 71 95 83 86 87C80 89 78 80 80 71Z'
            }
            fill="#C97C2E"
          />
        </>
      )}

      {isReading && <MiniBook x={62} y={71} />}

      {/* Puppy head */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        {/* Floppy caramel ears */}
        <path d="M38 25C25 27 20 43 27 52C32 56 38 49 41 37Z" fill="#9A531C" />
        <path d="M82 25C95 27 100 43 93 52C88 56 82 49 79 37Z" fill="#8A4816" />

        <ellipse cx="60" cy="39.5" rx="21.5" ry="18.5" fill="#E59847" />
        {/* Cream puppy snout */}
        <ellipse cx="60" cy="46.5" rx="12.5" ry="9" fill="#FFF7EB" />

        {isLegendary && <LegendaryCrown yOffset={-1} />}

        <ExpressiveEyes mood={mood} leftX={50} rightX={70} y={37.5} browColor="#7C3A0D" cheekOpacity={0.22} />
        <ellipse cx="60" cy="43.5" rx="4.5" ry="3.1" fill="#2A1F18" />
        <circle cx="58.6" cy="42.4" r="1.1" fill="#FFFFFF" fillOpacity="0.6" />
        {/* Cute joyful tongue when happy */}
        {isHappy && <path d="M57 52C57 57 63 57 63 52Z" fill="#FB7185" />}
        <ExpressiveMouth mood={mood} y={49.5} lineColor="#5E361E" openFill="#E11D48" />
      </g>
    </g>
  );
};

/**
 * 8. Kot Leo (gatto) — Sleek apricot tabby cat with soft stripes, curled tail & emerald bowtie.
 */
const GattoCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      <g className="animate-dune-scarf">
        <path d="M36 91C16 90 12 72 22 61C27 56 32 62 28 69C24 76 28 83 37 84" stroke="#F59E0B" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M21 82L16 80M18 72L14 70M23 64L19 60" stroke="#C77406" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      <path d="M38 67C38 56 82 56 82 67L85 84C86 97 75 103 60 103C45 103 34 97 35 84Z" fill="#F59E0B" />
      <path d="M62 58C75 59 82 63 83 70L85 84C86 97 75 103 60 103C71 96 74 80 71 67Z" fill="#DE8806" fillOpacity="0.45" />
      <path d="M40 80L46 82M39 87L45 88M80 80L74 82M81 87L75 88" stroke="#C77406" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M46 69C46 64 74 64 74 69C76 81 71 94 60 96C49 94 44 81 46 69Z" fill="#FFF3D1" />

      <ellipse cx="46" cy="101.5" rx="7.5" ry="4.5" fill="#FFF3D1" />
      <ellipse cx="74" cy="101.5" rx="7.5" ry="4.5" fill="#FFF3D1" />

      {/* Emerald bowtie */}
      <path d="M48 61L60 66L48 71Z" fill="#15803D" />
      <path d="M72 61L60 66L72 71Z" fill="#16A34A" />
      <circle cx="60" cy="66" r="2.8" fill="#FACC15" />

      {isHappy ? (
        <>
          <path d="M38 68C24 57 20 43 28 38C34 35 40 48 41 63Z" fill="#DE8806" />
          <path d="M82 68C96 57 100 43 92 38C86 35 80 48 79 63Z" fill="#DE8806" />
        </>
      ) : isThinking ? (
        <>
          <path d="M38 69C28 72 27 83 35 87C41 88 43 79 41 71Z" fill="#DE8806" />
          <g className="animate-char-scratch">
            <path d="M81 68C96 58 97 37 86 25C81 21 76 27 79 36C84 46 81 57 77 65Z" fill="#DE8806" />
            <circle cx="81" cy="24" r="4.3" fill="#FFF3D1" />
          </g>
        </>
      ) : isSpeaking ? (
        <>
          <path d="M38 69C28 72 27 83 35 87C41 88 43 79 41 71Z" fill="#DE8806" />
          <path d="M82 68C95 63 99 51 92 47C86 44 81 55 79 65Z" fill="#DE8806" />
        </>
      ) : (
        <>
          <path d="M38 69C28 72 27 83 35 87C41 88 43 79 41 71Z" fill="#DE8806" />
          <path d="M82 69C92 72 93 83 85 87C79 88 77 79 79 71Z" fill="#DE8806" />
          <circle cx="35" cy="84" r="2.8" fill="#FFF3D1" />
          <circle cx="85" cy="84" r="2.8" fill="#FFF3D1" />
        </>
      )}

      {isReading && <MiniBook x={63} y={71} />}

      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <path d="M34 34L36 12L53 24Z" fill="#F59E0B" />
        <path d="M86 34L84 12L67 24Z" fill="#DE8806" />
        <path d="M39 30L40 17L49 25Z" fill="#F9A8B8" />
        <path d="M81 30L80 17L71 25Z" fill="#F48EA2" />

        <path d="M34 40C34 25 46 19 60 19C74 19 86 25 86 40C91 44 90 52 84 55C78 60 70 63 60 63C50 63 42 60 36 55C30 52 29 44 34 40Z" fill="#F59E0B" />
        <path d="M53 22L56 29.5L60 24L64 29.5L67 22" stroke="#B45309" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />

        {isLegendary && <LegendaryCrown yOffset={-1} />}

        <ellipse cx="54.8" cy="49" rx="6.4" ry="4.8" fill="#FFF3D1" />
        <ellipse cx="65.2" cy="49" rx="6.4" ry="4.8" fill="#FFF3D1" />

        {isHappy ? (
          <>
            <path d="M45.5 39Q49.8 34.2 54 39" stroke={DARK_INK} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M66 39Q70.2 34.2 74.5 39" stroke={DARK_INK} strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <g className={isThinking || mood === 'sad' ? '' : 'animate-char-blink'}>
            <ellipse cx="50" cy="39" rx="4.6" ry="4.4" fill="#D9F99D" />
            <ellipse cx="70" cy="39" rx="4.6" ry="4.4" fill="#D9F99D" />
            <ellipse cx={isThinking ? 51 : 50} cy={isThinking ? 38.2 : 39} rx="1.8" ry="3.2" fill={DARK_INK} />
            <ellipse cx={isThinking ? 71 : 70} cy={isThinking ? 38.2 : 39} rx="1.8" ry="3.2" fill={DARK_INK} />
            <circle cx="51.2" cy="37.2" r="0.95" fill="#FFFFFF" />
            <circle cx="71.2" cy="37.2" r="0.95" fill="#FFFFFF" />
          </g>
        )}

        <path d="M56.8 45.2H63.2L60 48.2Z" fill="#FB7185" />
        <path d="M44 47.5Q35 45 28 46.5M44 50.5Q35 50.5 27 52.5" stroke="#B45309" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M76 47.5Q85 45 92 46.5M76 50.5Q85 50.5 93 52.5" stroke="#B45309" strokeWidth="1.4" strokeLinecap="round" />

        <ExpressiveMouth mood={mood} y={51.5} lineColor="#8F4C39" openFill="#C83E3A" />
      </g>
    </g>
  );
};

/**
 * 9. Pingwin Chiara (chiara) — Sleek adorable penguin with white belly, golden beak, flippers & teal scarf!
 */
const ChiaraCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Cute rounded orange webbed feet */}
      <ellipse cx="47" cy="103" rx="9" ry="4.5" fill="#F59E0B" />
      <ellipse cx="73" cy="103" rx="9" ry="4.5" fill="#F59E0B" />

      {/* Sleek pear-shaped navy penguin body */}
      <path d="M35 50C35 22 46 16 60 16C74 16 85 22 85 50L90 81C91 96 78 103 60 103C42 103 29 96 30 81Z" fill="#1E293B" />
      {/* Crisp white belly */}
      <path d="M41 56C41 48 79 48 79 56L82 82C83 94 72 100 60 100C48 100 37 94 38 82Z" fill="#FFFFFF" />

      {/* Cute penguin flippers */}
      <g className="animate-dune-wing">
        <path
          d={
            isHappy
              ? 'M34 59C17 47 13 33 21 28C27 25 34 39 37 55Z'
              : 'M34 58C22 66 20 82 28 89C34 91 37 79 37 64Z'
          }
          fill="#0F172A"
        />
      </g>
      <g className="animate-dune-wing">
        <path
          d={
            isHappy
              ? 'M86 59C103 47 107 33 99 28C93 25 86 39 83 55Z'
              : isSpeaking
                ? 'M86 59C99 53 104 41 96 37C90 34 85 45 83 55Z'
                : 'M86 58C98 66 100 82 92 89C86 91 83 79 83 64Z'
          }
          fill="#0F172A"
        />
      </g>

      {/* Cozy teal winter scarf */}
      <path d="M35 54C45 63 75 63 85 54L84 61C74 69 46 69 36 61Z" fill="#0D9488" />
      <path d="M66 60L76 79L68 82L60 63Z" fill="#0F766E" className="animate-dune-scarf" />

      {isReading && <MiniBook x={62} y={71} />}

      {/* Penguin face mask */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <ellipse cx="50" cy="40.5" rx="11.5" ry="12" fill="#FFFFFF" />
        <ellipse cx="70" cy="40.5" rx="11.5" ry="12" fill="#FFFFFF" />

        {/* Chic teal beret (hidden in winter mode when the knit winter beanie appears) */}
        {isLegendary ? (
          <LegendaryCrown yOffset={-2} />
        ) : (
          <g className="winter-hide">
            <path d="M38 25C39 13 62 9 78 18C81 21 79 26 72 26H43C40 26 38 25 38 25Z" fill="#0D9488" />
            <circle cx="60" cy="12" r="2.6" fill="#0F766E" />
          </g>
        )}

        <ExpressiveEyes mood={mood} leftX={49.5} rightX={70.5} y={39.5} browColor="#0F172A" cheekOpacity={0.34} />

        {/* Bright golden penguin beak */}
        <path
          d={isSpeaking ? 'M53 44.5Q60 41.5 67 44.5Q64 53 60 55Q56 53 53 44.5Z' : 'M53.5 44.5Q60 42 66.5 44.5Q63.5 50.5 60 52Q56.5 50.5 53.5 44.5Z'}
          fill="#F59E0B"
        />
      </g>
    </g>
  );
};

/**
 * 10. Wilk Stilgar (stilgar) — Noble arctic/desert wolf with fluffy cheek ruff, luminous sky-blue eyes & ochre scarf.
 */
const StilgarCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Fluffy wolf tail */}
      <path d="M36 86C16 84 11 67 21 55C26 49 32 56 28 65C25 73 29 79 38 80Z" fill="#64748B" className="animate-dune-scarf" />
      <path d="M21 55C24 51 29 53 31 58C26 60 22 63 18 65Z" fill="#F8FAFC" />

      {/* Sturdy wolf body */}
      <path d="M36 63C36 52 84 52 84 63L87 86C88 98 76 104 60 104C44 104 32 98 33 86Z" fill="#64748B" />
      <path d="M62 56C75 58 83 63 85 72L87 86C88 98 76 104 60 104C71 97 75 80 72 65Z" fill="#475569" fillOpacity="0.45" />
      <path d="M44 65Q48 73 52 70Q56 78 60 74Q64 78 68 70Q72 73 76 65C76 89 69 97 60 97C51 97 44 89 44 65Z" fill="#F1F5F9" />

      {/* Ochre desert nomad scarf */}
      <path d="M37 56C46 64 74 64 83 56L82 63C72 70 48 70 38 63Z" fill="#C46522" />
      <path d="M66 61L76 80L68 83L60 63Z" fill="#9A481B" className="animate-dune-scarf" />

      {/* Wolf paws */}
      <ellipse cx="47" cy="102" rx="8" ry="4.5" fill="#475569" />
      <ellipse cx="73" cy="102" rx="8" ry="4.5" fill="#475569" />

      {/* Arms */}
      {isHappy ? (
        <>
          <path d="M36 66C20 55 16 42 24 36C31 32 37 45 38 61Z" fill="#475569" />
          <path d="M84 66C100 55 104 42 96 36C89 32 83 45 82 61Z" fill="#475569" />
        </>
      ) : (
        <>
          <path d="M36 67C25 71 25 83 34 87C40 89 42 80 40 71Z" fill="#475569" />
          <path
            d={
              isSpeaking
                ? 'M84 65C96 59 101 47 94 42C88 38 82 48 80 59Z'
                : 'M84 67C95 71 95 83 86 87C80 89 78 80 80 71Z'
            }
            fill="#475569"
          />
        </>
      )}

      {isReading && <MiniBook x={62} y={71} />}

      {/* Wolf head */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <path d="M36 33L34 11L52 24Z" fill="#64748B" />
        <path d="M84 33L86 11L68 24Z" fill="#475569" />
        <path d="M40 29L39 17L49 25Z" fill="#CBD5E1" />
        <path d="M80 29L81 17L71 25Z" fill="#CBD5E1" />

        {/* Fluffy wolf cheek ruff silhouette */}
        <path d="M37 39C37 25 48 20 60 20C72 20 83 25 83 39L90 45L82 49L85 54C75 59 68 62 60 62C52 62 45 59 35 54L38 49L30 45Z" fill="#64748B" />
        <path d="M38 45C44 41 52 43 60 45C68 43 76 41 82 45C78 55 69 60 60 60C51 60 42 55 38 45Z" fill="#F1F5F9" />

        {isLegendary && <LegendaryCrown yOffset={-1} />}

        <ExpressiveEyes mood={mood} eyeColor="#0284C7" leftX={50} rightX={70} y={39} browColor="#334155" cheekOpacity={0} showWhites />
        <path d="M55.5 45.5H64.5L60 49.5Z" fill="#1E293B" />
        <ExpressiveMouth mood={mood} y={52.5} lineColor="#334155" openFill="#E11D48" />
      </g>
    </g>
  );
};

/**
 * 11. Lis Pustyni (fennec) — Sleek desert fox with big warm ears, cream ruff & terracotta scarf.
 */
const FennecCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      <g className="animate-dune-scarf">
        <path d="M38 92C16 92 8 74 16 58C20 51 28 53 31 61C34 69 27 77 39 81Z" fill="#E6B87D" />
        <path d="M16 58C18 52 25 52 29 58C25 60 22 63 17 65C15 62 15 60 16 58Z" fill="#FFFDF7" />
      </g>

      <path d="M40 66C40 57 80 57 80 66L84 89C84 99 74 104 60 104C46 104 36 99 36 89Z" fill="#E6B87D" />
      <path d="M44 68Q47 75 51 73Q55 80 60 76Q65 80 69 73Q73 75 76 68C76 90 69 97 60 97C51 97 44 90 44 68Z" fill="#FFFDF7" />

      <ellipse cx="47" cy="102" rx="7" ry="4.2" fill="#B45309" />
      <ellipse cx="73" cy="102" rx="7" ry="4.2" fill="#B45309" />

      <path d="M41 61C49 67 71 67 79 61L76 69C66 73 54 73 44 69Z" fill="#C96A2A" />
      <path d="M64 67L74 82L66 84L59 70Z" fill="#B2561C" className="animate-dune-scarf" />

      {isHappy ? (
        <>
          <path d="M40 68C26 57 22 44 30 39C35 36 40 49 41 64Z" fill="#D99B52" />
          <path d="M80 68C94 57 98 44 90 39C85 36 80 49 79 64Z" fill="#D99B52" />
        </>
      ) : isThinking ? (
        <>
          <path d="M40 69C30 72 29 83 37 87C42 88 43 79 41 71Z" fill="#D99B52" />
          <g className="animate-char-scratch">
            <path d="M80 68C94 58 95 39 85 27C80 23 75 29 78 37C83 47 80 57 76 65Z" fill="#D99B52" />
            <circle cx="80" cy="26" r="4" fill="#B45309" />
          </g>
        </>
      ) : isSpeaking ? (
        <>
          <path d="M40 69C30 72 29 83 37 87C42 88 43 79 41 71Z" fill="#D99B52" />
          <path d="M80 68C93 63 97 51 90 47C84 44 80 55 79 65Z" fill="#D99B52" />
        </>
      ) : (
        <>
          <path d="M40 69C30 72 29 83 37 87C42 88 43 79 41 71Z" fill="#D99B52" />
          <path d="M80 69C90 72 91 83 83 87C78 88 77 79 79 71Z" fill="#D99B52" />
        </>
      )}

      {isReading && <MiniBook x={63} y={71} />}

      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <g className="animate-dune-ear">
          <path d="M42 36C29 29 19 19 17 8C29 11 43 19 52 27Z" fill="#E6B87D" />
          <path d="M40 32C30 26 23 19 21 12C30 15 41 21 48 27Z" fill="#FDBA74" />
        </g>
        <g className="animate-dune-ear">
          <path d="M78 36C91 29 101 19 103 8C91 11 77 19 68 27Z" fill="#D9A86C" />
          <path d="M80 32C90 26 97 19 99 12C90 15 79 21 72 27Z" fill="#FCA85B" />
        </g>

        <path d="M39 39C39 27 49 23 60 23C71 23 81 27 81 39L89 45L81 49L84 53C74 58 67 61 60 61C53 61 46 58 36 53L39 49L31 45Z" fill="#E6B87D" />
        <path d="M37 46C43 42 52 44 60 46C68 44 77 42 83 46C79 55 69 60 60 60C51 60 41 55 37 46Z" fill="#FFFDF7" />
        <path d="M55 27L60 24L65 27L60 35Z" fill="#D99B52" fillOpacity="0.6" />

        {isLegendary && <LegendaryCrown yOffset={-1} />}

        <ExpressiveEyes mood={mood} eyeColor="#0369A1" leftX={50} rightX={70} y={40} cheekOpacity={0.22} />
        <path d="M56.5 46.5H63.5L60 50Z" fill={DARK_INK} />
        <ExpressiveMouth mood={mood} y={53} lineColor="#8F4C39" openFill="#C83E3A" />
      </g>
    </g>
  );
};

/**
 * 12. Żabka Dalia (dalia) — Adorable cheerful green frog with raised top eyes, cream belly & saffron scarf!
 */
const DaliaCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Cute frog feet */}
      <ellipse cx="44" cy="102" rx="10" ry="4.6" fill="#15803D" />
      <ellipse cx="76" cy="102" rx="10" ry="4.6" fill="#15803D" />

      {/* Plump emerald frog body */}
      <path d="M35 63C35 50 85 50 85 63L89 84C90 97 77 104 60 104C43 104 30 97 31 84Z" fill="#22C55E" />
      <path d="M63 54C77 56 84 62 86 71L89 84C90 97 77 104 60 104C71 97 75 79 72 64Z" fill="#16A34A" fillOpacity="0.45" />
      <ellipse cx="60" cy="82" rx="16.5" ry="16" fill="#ECFCCB" />

      {/* Golden saffron scarf */}
      <path d="M36 57C46 65 74 65 84 57L83 63C73 70 47 70 37 63Z" fill="#F59E0B" />
      <path d="M65 62L75 79L67 82L59 64Z" fill="#D97706" className="animate-dune-scarf" />

      {/* Arms */}
      {isHappy ? (
        <>
          <path d="M35 66C19 55 16 42 24 36C31 32 37 45 38 61Z" fill="#16A34A" />
          <path d="M85 66C101 55 104 42 96 36C89 32 83 45 82 61Z" fill="#16A34A" />
        </>
      ) : (
        <>
          <path d="M35 67C24 71 24 83 33 87C39 89 41 80 39 71Z" fill="#16A34A" />
          <path
            d={
              isSpeaking
                ? 'M85 65C97 59 102 47 95 42C89 38 83 48 81 59Z'
                : 'M85 67C96 71 96 83 87 87C81 89 79 80 81 71Z'
            }
            fill="#16A34A"
          />
        </>
      )}

      {isReading && <MiniBook x={62} y={71} />}

      {/* Frog Head with cute raised eyes */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <circle cx="44" cy="27" r="10.5" fill="#22C55E" />
        <circle cx="76" cy="27" r="10.5" fill="#22C55E" />
        <ellipse cx="60" cy="43" rx="25" ry="16.5" fill="#22C55E" />
        <ellipse cx="42" cy="46.5" rx="4.5" ry="2.6" fill="#FDA4AF" fillOpacity="0.65" />
        <ellipse cx="78" cy="46.5" rx="4.5" ry="2.6" fill="#FDA4AF" fillOpacity="0.65" />

        {isLegendary && <LegendaryCrown yOffset={-3} />}

        {/* Raised frog eyes */}
        {isHappy ? (
          <>
            <path d="M39 27Q44 22 49 27" stroke="#064E3B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M71 27Q76 22 81 27" stroke="#064E3B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <g className={isThinking ? '' : 'animate-char-blink'}>
            <circle cx="44" cy="27" r="6.4" fill="#FFFFFF" />
            <circle cx="76" cy="27" r="6.4" fill="#FFFFFF" />
            <circle cx="44.5" cy="27.2" r="3" fill="#064E3B" />
            <circle cx="75.5" cy="27.2" r="3" fill="#064E3B" />
            <circle cx="45.6" cy="25.8" r="1.2" fill="#FFFFFF" />
            <circle cx="76.6" cy="25.8" r="1.2" fill="#FFFFFF" />
          </g>
        )}

        {/* Cute nostrils */}
        <circle cx="56" cy="40.5" r="1.4" fill="#15803D" />
        <circle cx="64" cy="40.5" r="1.4" fill="#15803D" />
        <ExpressiveMouth mood={mood} y={48} lineColor="#14532D" openFill="#E11D48" />
      </g>
    </g>
  );
};

/**
 * 13. Sokół Atreidesów (falcon) — Sleek borderless raptor with layered wings & brass aviator goggles.
 */
const FalconCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isSpeaking = mood === 'speaking';
  const isReading = mood === 'reading';

  return (
    <g>
      <path d="M48 92L38 106L48 103L53 109L60 102L67 109L72 103L82 106L72 92Z" fill="#733915" />

      <g className="animate-dune-wing">
        <path
          d={
            isHappy
              ? 'M41 67C23 50 11 33 17 24C22 28 24 31 28 34C24 27 25 23 29 29C32 34 33 38 37 42C36 33 39 36 42 52Z'
              : 'M40 64C23 64 14 78 21 90C25 89 27 86 28 84C29 90 33 93 38 92C41 87 42 78 42 68Z'
          }
          fill="#92400E"
        />
      </g>
      <g className="animate-dune-wing">
        <path
          d={
            isHappy
              ? 'M79 67C97 50 109 33 103 24C98 28 96 31 92 34C96 27 95 23 91 29C88 34 87 38 83 42C84 33 81 36 78 52Z'
              : 'M80 64C97 64 106 78 99 90C95 89 93 86 92 84C91 90 87 93 82 92C79 87 78 78 78 68Z'
          }
          fill="#85380C"
        />
      </g>

      <path d="M39 65C39 54 81 54 81 65C83 84 74 99 60 100C46 99 37 84 39 65Z" fill="#A4511E" />
      <path d="M45 69C45 63 75 63 75 69C75 86 68 96 60 97C52 96 45 86 45 69Z" fill="#FFFDF7" />
      <path d="M50 74L54 77L58 74L62 77L66 74L70 77" stroke="#A4511E" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M51 81L55 84L60 81L65 84L69 81" stroke="#C2621A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

      {/* Golden talons */}
      <path d="M46 98L42 105M49 98L49 106M52 98L56 105" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M68 98L64 105M71 98L71 106M74 98L78 105" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />

      {/* Cobalt scout scarf */}
      <path d="M41 61C50 66 70 66 79 61L77 66.5C68 70 52 70 43 66.5Z" fill="#1CB0F6" />
      <path d="M68 65L79 77L72 80L63 67Z" fill="#0284C7" className="animate-dune-scarf" />

      {isReading && <MiniBook x={62} y={71} />}

      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <path d="M49 23L46 11L56 19L59 8L64 19L73 11L71 23Z" fill="#78350F" />
        <path d="M39 41C39 27 48 21 60 21C72 21 81 27 81 41L86 45L80 49C77 57 69 61 60 61C51 61 43 57 40 49L34 45Z" fill="#92400E" />
        <path d="M43 43C48 36 72 36 77 43C74 55 68 59 60 59C52 59 46 55 43 43Z" fill="#FFFDF7" />
        <path d="M42 44L47 54L50 51L46 43Z" fill="#5C2807" />
        <path d="M78 44L73 54L70 51L74 43Z" fill="#5C2807" />

        {/* Brass aviator goggles */}
        <rect x="40" y="25.5" width="40" height="4.2" rx="2.1" fill="#292119" />
        <circle cx="49" cy="27.6" r="4.8" fill="#38BDF8" stroke="#F59E0B" strokeWidth="1.9" />
        <circle cx="71" cy="27.6" r="4.8" fill="#38BDF8" stroke="#F59E0B" strokeWidth="1.9" />
        <circle cx="47.4" cy="26.2" r="1.1" fill="#FFFFFF" fillOpacity="0.85" />
        <circle cx="69.4" cy="26.2" r="1.1" fill="#FFFFFF" fillOpacity="0.85" />

        {isLegendary && <LegendaryCrown yOffset={-4} />}

        <ExpressiveEyes mood={mood} leftX={50} rightX={70} y={41.5} browColor="#5C2807" cheekOpacity={0} />

        {/* Hooked golden beak */}
        <ellipse cx="60" cy="44.8" rx="5" ry="2.2" fill="#FDE047" />
        <path
          d={
            isSpeaking
              ? 'M54.5 45.2Q60 44 65.5 45.2Q63.5 52 60 55.5Q56.5 52 54.5 45.2Z'
              : 'M54.5 45.2Q60 44 65.5 45.2Q64.5 50.5 60 53.5Q55.5 50.5 54.5 45.2Z'
          }
          fill="#F59E0B"
        />
      </g>
    </g>
  );
};

/**
 * 14. Bóbr Bram (bram) — Sturdy cozy beaver with flat cross-hatched tail, buck teeth & brass monocle!
 */
const BramCharacter: React.FC<{ mood: CharacterMood; isLegendary?: boolean }> = ({
  mood,
  isLegendary,
}) => {
  const isThinking = mood === 'thinking';
  const isHappy = mood === 'happy';
  const isReading = mood === 'reading';

  return (
    <g>
      {/* Flat cross-hatched beaver paddle tail */}
      <g className="animate-dune-scarf">
        <ellipse cx="26" cy="84" rx="13" ry="8" transform="rotate(24 26 84)" fill="#5E361E" />
        <path d="M18 79L29 89M22 76L33 86M19 86L31 78" stroke="#3D2212" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* Plump beaver body */}
      <path d="M35 62C35 50 85 50 85 62L89 85C90 98 77 104 60 104C43 104 30 98 31 85Z" fill="#7C4B2C" />
      <path d="M62 54C76 56 84 62 86 71L89 85C90 98 77 104 60 104C71 97 75 79 72 64Z" fill="#5E361E" fillOpacity="0.45" />
      <ellipse cx="60" cy="82" rx="15" ry="15" fill="#C99666" />

      {/* Warm pine scarf */}
      <path d="M36 56C46 65 74 65 84 56L83 63C73 70 47 70 37 63Z" fill="#166534" />
      <path d="M65 62L75 79L67 82L59 64Z" fill="#14532D" className="animate-dune-scarf" />

      {/* Paws */}
      <ellipse cx="47" cy="102" rx="8.5" ry="4.6" fill="#4A2A18" />
      <ellipse cx="73" cy="102" rx="8.5" ry="4.6" fill="#4A2A18" />

      {/* Arms */}
      {isHappy ? (
        <>
          <path d="M35 66C19 55 16 42 24 36C31 32 37 45 38 61Z" fill="#5E361E" />
          <path d="M85 66C101 55 104 42 96 36C89 32 83 45 82 61Z" fill="#5E361E" />
        </>
      ) : (
        <>
          <path d="M35 67C24 71 24 83 33 87C39 89 41 80 39 71Z" fill="#5E361E" />
          <path d="M85 67C96 71 96 83 87 87C81 89 79 80 81 71Z" fill="#5E361E" />
        </>
      )}

      {isReading && <MiniBook x={62} y={71} />}

      {/* Beaver head */}
      <g className={isThinking ? 'animate-char-head-think' : ''}>
        <circle cx="40" cy="24" r="6" fill="#7C4B2C" />
        <circle cx="80" cy="24" r="6" fill="#5E361E" />
        <circle cx="40" cy="24.5" r="2.8" fill="#C99666" />
        <circle cx="80" cy="24.5" r="2.8" fill="#C99666" />

        <ellipse cx="60" cy="40" rx="22" ry="18.5" fill="#7C4B2C" />
        {/* Warm cream beaver muzzle */}
        <ellipse cx="60" cy="47.5" rx="11.5" ry="7.8" fill="#E3B38C" />

        {isLegendary && <LegendaryCrown yOffset={-2} />}

        {/* Sleek brass monocle */}
        <circle cx="70" cy="37.8" r="6.6" fill="#FFFFFF" fillOpacity="0.22" stroke="#F59E0B" strokeWidth="1.8" />

        <ExpressiveEyes mood={mood} leftX={50} rightX={70} y={38} browColor="#4A2A18" cheekOpacity={0.18} />
        <ellipse cx="60" cy="43.5" rx="4.6" ry="3.1" fill="#2A1F18" />
        {/* Cute iconic beaver buck teeth */}
        <rect x="55.5" y="48.5" width="4" height="5.5" rx="1.2" fill="#FFFFFF" stroke="#5E361E" strokeWidth="1" />
        <rect x="60.5" y="48.5" width="4" height="5.5" rx="1.2" fill="#FFFFFF" stroke="#5E361E" strokeWidth="1" />
      </g>
    </g>
  );
};

interface WinterHatSpec {
  color: string;
  shade: string;
  stripe: string;
  cuff: string;
  pom: string;
  x: number;
  width: number;
  brimY: number;
  crownHeight: number;
  tiltDeg?: number;
}

const WINTER_HATS: Record<CharacterId, WinterHatSpec> = {
  valeria: { color: '#BE123C', shade: '#9F1239', stripe: '#FDE68A', cuff: '#F8FAFC', pom: '#F8FAFC', x: 39, width: 42, brimY: 20, crownHeight: 15, tiltDeg: -2 },
  orso: { color: '#0284C7', shade: '#0369A1', stripe: '#E0F2FE', cuff: '#F8FAFC', pom: '#F8FAFC', x: 40, width: 40, brimY: 16, crownHeight: 14, tiltDeg: 0 },
  sofia: { color: '#15803D', shade: '#166534', stripe: '#FDE68A', cuff: '#FFFBEB', pom: '#F59E0B', x: 45, width: 30, brimY: 23, crownHeight: 12, tiltDeg: 0 },
  marco: { color: '#DC2626', shade: '#B91C1C', stripe: '#22C55E', cuff: '#F8FAFC', pom: '#22C55E', x: 38, width: 44, brimY: 21, crownHeight: 15, tiltDeg: -3 },
  panda: { color: '#0284C7', shade: '#0369A1', stripe: '#E11D48', cuff: '#F8FAFC', pom: '#F8FAFC', x: 38, width: 44, brimY: 18, crownHeight: 15, tiltDeg: 0 },
  nonna: { color: '#7C3AED', shade: '#5B21B6', stripe: '#FBCFE8', cuff: '#F8FAFC', pom: '#F8FAFC', x: 38, width: 44, brimY: 19, crownHeight: 14, tiltDeg: 0 },
  luca: { color: '#1D4ED8', shade: '#1E3A8A', stripe: '#38BDF8', cuff: '#F8FAFC', pom: '#F59E0B', x: 39, width: 42, brimY: 21, crownHeight: 15, tiltDeg: -2 },
  gatto: { color: '#E11D48', shade: '#BE123C', stripe: '#FECDD3', cuff: '#F8FAFC', pom: '#F8FAFC', x: 44, width: 32, brimY: 21, crownHeight: 13, tiltDeg: 0 },
  chiara: { color: '#0D9488', shade: '#0F766E', stripe: '#FEF3C7', cuff: '#F8FAFC', pom: '#F8FAFC', x: 37, width: 46, brimY: 20, crownHeight: 15, tiltDeg: 2 },
  stilgar: { color: '#C2621A', shade: '#9A3412', stripe: '#7DD3FC', cuff: '#F0F9FF', pom: '#F8FAFC', x: 43, width: 34, brimY: 23, crownHeight: 12, tiltDeg: 0 },
  fennec: { color: '#EA580C', shade: '#C2410C', stripe: '#FEF08A', cuff: '#F8FAFC', pom: '#F8FAFC', x: 44, width: 32, brimY: 25, crownHeight: 12, tiltDeg: 0 },
  dalia: { color: '#BE185D', shade: '#9D174D', stripe: '#FDE68A', cuff: '#FFFDF7', pom: '#FDE68A', x: 46, width: 28, brimY: 29, crownHeight: 12, tiltDeg: 0 },
  falcon: { color: '#0369A1', shade: '#075985', stripe: '#7DD3FC', cuff: '#F8FAFC', pom: '#F8FAFC', x: 41, width: 38, brimY: 19, crownHeight: 14, tiltDeg: 0 },
  bram: { color: '#166534', shade: '#14532D', stripe: '#F59E0B', cuff: '#F8FAFC', pom: '#F59E0B', x: 39, width: 42, brimY: 21, crownHeight: 15, tiltDeg: -2 },
};

const WinterHatOverlay: React.FC<{ character: CharacterId; mood: CharacterMood }> = ({
  character,
  mood,
}) => {
  const spec = WINTER_HATS[character];
  const cx = spec.x + spec.width / 2;
  const rx = spec.width / 2;
  const topY = spec.brimY - spec.crownHeight;
  const cuffH = Math.max(6.5, spec.width * 0.17);
  const pomR = Math.max(4.4, spec.width * 0.115);
  const transform = spec.tiltDeg ? `rotate(${spec.tiltDeg} ${cx} ${spec.brimY})` : undefined;

  return (
    <g
      className={`winter-hat ${mood === 'thinking' ? 'animate-char-head-think' : ''}`}
      transform={transform}
    >
      {/* Knit dome */}
      <path
        d={`M${spec.x + 1} ${spec.brimY + 1} C${spec.x + 1} ${topY + 3} ${cx - rx * 0.55} ${topY} ${cx} ${topY} C${cx + rx * 0.55} ${topY} ${spec.x + spec.width - 1} ${topY + 3} ${spec.x + spec.width - 1} ${spec.brimY + 1} Z`}
        fill={spec.color}
        stroke={DARK_INK}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Subtle right-side shading */}
      <path
        d={`M${cx} ${topY + 1} C${cx + rx * 0.52} ${topY + 1} ${spec.x + spec.width - 2} ${topY + 4} ${spec.x + spec.width - 2} ${spec.brimY} L${cx + rx * 0.2} ${spec.brimY} C${cx + rx * 0.35} ${topY + spec.crownHeight * 0.45} ${cx + rx * 0.12} ${topY + 2} ${cx} ${topY + 1} Z`}
        fill={spec.shade}
        fillOpacity="0.45"
      />
      {/* Cozy woven stripe */}
      <path
        d={`M${spec.x + 3} ${spec.brimY - 4} Q${cx} ${spec.brimY - 7.5} ${spec.x + spec.width - 3} ${spec.brimY - 4}`}
        stroke={spec.stripe}
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      {/* Vertical knit ribs on crown */}
      <path
        d={`M${cx - rx * 0.45} ${topY + 5} V${spec.brimY - 5} M${cx} ${topY + 3} V${spec.brimY - 5} M${cx + rx * 0.45} ${topY + 5} V${spec.brimY - 5}`}
        stroke="#FFFFFF"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Fluffy folded brim cuff */}
      <rect
        x={spec.x - 2}
        y={spec.brimY - cuffH * 0.35}
        width={spec.width + 4}
        height={cuffH}
        rx={cuffH / 2}
        fill={spec.cuff}
        stroke={DARK_INK}
        strokeWidth="1.8"
      />
      <path
        d={`M${spec.x + 5} ${spec.brimY - cuffH * 0.2} V${spec.brimY + cuffH * 0.52} M${spec.x + 12} ${spec.brimY - cuffH * 0.2} V${spec.brimY + cuffH * 0.52} M${cx} ${spec.brimY - cuffH * 0.2} V${spec.brimY + cuffH * 0.52} M${spec.x + spec.width - 12} ${spec.brimY - cuffH * 0.2} V${spec.brimY + cuffH * 0.52} M${spec.x + spec.width - 5} ${spec.brimY - cuffH * 0.2} V${spec.brimY + cuffH * 0.52}`}
        stroke="#CBD5E1"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Fluffy pom-pom on top */}
      <circle
        cx={cx}
        cy={topY - pomR * 0.35}
        r={pomR}
        fill={spec.pom}
        stroke={DARK_INK}
        strokeWidth="1.7"
      />
      <circle cx={cx - pomR * 0.32} cy={topY - pomR * 0.62} r={pomR * 0.28} fill="#FFFFFF" fillOpacity="0.9" />
    </g>
  );
};

export const AnimatedCharacterSvg: React.FC<AnimatedCharacterSvgProps> = ({
  character,
  mood,
  isLegendary = false,
  className = 'w-28 h-28',
}) => {
  const motionClass = getWrapperMotionClass(mood);
  const label = `${getCharacterDisplayName(character)} — ${getCharacterAriaMoodLabel(mood)}`;

  return (
    <div
      data-testid="animated-character"
      data-character={character}
      data-mood={mood}
      role="img"
      aria-label={label}
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <svg
        viewBox="8 4 104 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        {/* Soft grounded contact shadow — calm & modern like Duolingo */}
        <ellipse cx="60" cy="107.5" rx="28" ry="4.5" fill={DARK_INK} fillOpacity="0.09" />

        <g className={motionClass}>
          {character === 'sofia' && <SofiaCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'orso' && <OrsoCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'marco' && <MarcoCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'panda' && <PandaCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'nonna' && <NonnaCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'luca' && <LucaCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'gatto' && <GattoCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'chiara' && <ChiaraCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'stilgar' && <StilgarCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'fennec' && <FennecCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'valeria' && <ValeriaCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'dalia' && <DaliaCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'falcon' && <FalconCharacter mood={mood} isLegendary={isLegendary} />}
          {character === 'bram' && <BramCharacter mood={mood} isLegendary={isLegendary} />}
          {!isLegendary && <WinterHatOverlay character={character} mood={mood} />}
        </g>

        <MoodOverlayCues mood={mood} />
      </svg>
    </div>
  );
};
