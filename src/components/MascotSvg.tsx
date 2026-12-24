import React from 'react';

interface MascotProps {
  mood?: 'normal' | 'celebrate' | 'encourage' | 'coffee' | 'legendary';
  className?: string;
}

const INK = '#231B12';

export const MascotSvg: React.FC<MascotProps> = ({
  mood = 'normal',
  className = 'w-20 h-20',
}) => {
  const isHeroPose = mood === 'celebrate' || mood === 'legendary';

  return (
    <svg
      viewBox="8 4 104 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} overflow-visible`}
      aria-hidden="true"
    >
      {/* Subtle translucent ground sand shadow — no backdrop/box */}
      <ellipse cx="60" cy="110" rx="30" ry="4.5" fill={INK} fillOpacity="0.14" />

      {/* Flowing Desert Nomad Cloak */}
      <path
        d="M34 65C18 72 13 92 22 103C34 99 44 96 58 96C74 96 86 99 98 103C107 92 102 72 86 65Z"
        fill="#A4511E"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M27 79L41 94M93 79L79 94" stroke="#6E3310" strokeWidth="1.5" strokeLinecap="round" />

      {/* Panda Ears */}
      <circle cx="33" cy="24" r="11.5" fill="#1F1914" stroke={INK} strokeWidth="2.1" />
      <circle cx="87" cy="24" r="11.5" fill="#1F1914" stroke={INK} strokeWidth="2.1" />
      <path d="M28 18C31 15.5 35 15 38 16.5" stroke="#EFE6D5" strokeOpacity="0.32" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M82 18C85 15.5 89 15 92 16.5" stroke="#EFE6D5" strokeOpacity="0.32" strokeWidth="1.6" strokeLinecap="round" />

      {/* Desert Traveler Torso */}
      <path
        d="M32 76C32 61 45 57 60 57C75 57 88 61 88 76C88 94 77 104 60 104C43 104 32 94 32 76Z"
        fill="#FAF5EA"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Warm Dune Torso Shadow */}
      <path
        d="M66 59C79 62 86 71 86 82C86 94 76 102 62 103C72 95 76 80 66 59Z"
        fill="#E6D9C2"
      />
      {/* Stillsuit Shoulder Mantle */}
      <path
        d="M33 72C40 63 80 63 87 72C84 80 74 83 60 83C46 83 36 80 33 72Z"
        fill="#292119"
        stroke={INK}
        strokeWidth="2"
      />

      {/* Brass Spice Compass Emblem */}
      <circle cx="60" cy="87" r="7" fill="#D97706" stroke={INK} strokeWidth="1.7" />
      <path
        d="M60 81.5L61.8 85.4L65.5 87L61.8 88.6L60 92.5L58.2 88.6L54.5 87L58.2 85.4Z"
        fill="#FAF5EA"
        stroke={INK}
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Arms */}
      {isHeroPose ? (
        <>
          <path
            d="M34 72C20 60 15 43 24 37C31 33 38 48 39 66Z"
            fill="#1F1914"
            stroke={INK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M86 72C100 60 105 43 96 37C89 33 82 48 81 66Z"
            fill="#1F1914"
            stroke={INK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </>
      ) : mood === 'encourage' ? (
        <>
          <path
            d="M34 71C23 68 19 81 26 88C32 93 38 83 38 72Z"
            fill="#1F1914"
            stroke={INK}
            strokeWidth="2.1"
          />
          <path
            d="M86 71C98 61 104 49 97 43C90 39 83 52 82 67Z"
            fill="#1F1914"
            stroke={INK}
            strokeWidth="2.1"
          />
        </>
      ) : mood === 'coffee' ? (
        <>
          <path
            d="M34 72C21 64 17 51 24 46C30 42 36 54 38 68Z"
            fill="#1F1914"
            stroke={INK}
            strokeWidth="2.1"
          />
          <path
            d="M84 73C94 70 98 79 92 86C87 91 81 84 82 75Z"
            fill="#1F1914"
            stroke={INK}
            strokeWidth="2.1"
          />
          <path d="M99 54C97 51 101 48 99 45" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M105 55C103 52 107 49 105 46" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M110 64C115 64 115 72 110 72"
            stroke="#C2621A"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M93 61H111L109 76C108.5 78 106.5 79 102 79C97.5 79 95.5 78 95 76L93 61Z"
            fill="#FAF5EA"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <rect x="97.5" y="66" width="3" height="6" fill="#15803D" />
          <rect x="100.5" y="66" width="3" height="6" fill="#FAF5EA" />
          <rect x="103.5" y="66" width="3" height="6" fill="#B91C1C" />
          <ellipse cx="102" cy="61" rx="9" ry="2.4" fill="#6E3310" stroke={INK} strokeWidth="1.4" />
        </>
      ) : (
        <>
          <path
            d="M34 71C23 72 20 84 27 90C33 95 38 85 38 74Z"
            fill="#1F1914"
            stroke={INK}
            strokeWidth="2.1"
          />
          <path
            d="M86 71C97 72 100 84 93 90C87 95 82 85 82 74Z"
            fill="#1F1914"
            stroke={INK}
            strokeWidth="2.1"
          />
          {/* Desert Wayfarer Staff */}
          <path d="M96 49V93" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
          <path d="M96 49V93" stroke="#C2621A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M96 63C103 59 107 62 105 68C101 70 97 67 96 63Z" fill="#15803D" stroke={INK} strokeWidth="1.4" />
        </>
      )}

      {/* Desert Boots / Feet */}
      <ellipse cx="45" cy="103" rx="9.5" ry="5.6" fill="#292119" stroke={INK} strokeWidth="2" />
      <ellipse cx="75" cy="103" rx="9.5" ry="5.6" fill="#292119" stroke={INK} strokeWidth="2" />
      <circle cx="45" cy="103" r="2.6" fill="#8E7554" />
      <circle cx="75" cy="103" r="2.6" fill="#8E7554" />

      {/* Desert Scarf / Collar */}
      <path
        d="M39 64C48 70 72 70 81 64L77 74C67 78 53 78 43 74Z"
        fill="#D97706"
        stroke={INK}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M56 71L64 71L62 82L58 82Z" fill="#B45309" stroke={INK} strokeWidth="1.6" />

      {/* Soft Plush Panda Head with Fluffy Cheek Tufts */}
      <path
        d="M28 43C28 24 41 16 60 16C79 16 92 24 92 43C97 46 97 52 90 55C85 65 74 70 60 70C46 70 35 65 30 55C23 52 23 46 28 43Z"
        fill="#FAF5EA"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Rosy Animal Cheeks */}
      <ellipse cx="36" cy="54" rx="4.5" ry="2.5" fill="#FDA4AF" fillOpacity="0.6" />
      <ellipse cx="84" cy="54" rx="4.5" ry="2.5" fill="#FDA4AF" fillOpacity="0.6" />
      {/* Head Warm Shadow */}
      <path
        d="M78 25C86 30 90 38 90 46C90 59 77 68 62 69C75 63 83 50 78 25Z"
        fill="#E6D9C2"
      />

      {/* Crown or Oasis Sprout Crest */}
      {mood === 'legendary' ? (
        <g>
          <path
            d="M43 19L47 5L55 13L60 2L65 13L73 5L77 19Z"
            fill="#F59E0B"
            stroke={INK}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <rect x="43" y="17.5" width="34" height="4.5" rx="1.5" fill="#B45309" stroke={INK} strokeWidth="1.7" />
          <circle cx="60" cy="11.5" r="2" fill="#38BDF8" />
        </g>
      ) : (
        <>
          <g className="winter-hide">
            <path d="M60 16C64 8 72 6 75 11C71 16 64 17 60 16Z" fill="#15803D" stroke={INK} strokeWidth="1.5" />
            <path d="M60 16C56 9 49 8 47 13C50 16 56 17 60 16Z" fill="#22C55E" stroke={INK} strokeWidth="1.5" />
          </g>
          {/* Cozy Winter Knit Beanie with Pom-Pom (visible only in winter theme) */}
          <g className="winter-hat">
            <path
              d="M36 25C36 10 47 5 60 5C73 5 84 10 84 25Z"
              fill="#0284C7"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M37 20C47 15 73 15 83 20" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
            <path d="M47 10V18M60 8V17M73 10V18" stroke="#BAE6FD" strokeWidth="1.4" strokeOpacity="0.6" strokeLinecap="round" />
            <rect x="33" y="21" width="54" height="9" rx="4.5" fill="#F8FAFC" stroke={INK} strokeWidth="2" />
            <path d="M41 22V29M49 22V29M57 22V29M65 22V29M73 22V29M80 22V29" stroke="#CBD5E1" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="60" cy="4.5" r="5.8" fill="#F8FAFC" stroke={INK} strokeWidth="1.9" />
            <circle cx="58.2" cy="3" r="1.8" fill="#FFFFFF" />
          </g>
        </>
      )}

      {/* Eye Patches */}
      <ellipse
        cx="46"
        cy="42"
        rx="10"
        ry="11"
        transform="rotate(-16 46 42)"
        fill="#1F1914"
        stroke={INK}
        strokeWidth="1.3"
      />
      <ellipse
        cx="74"
        cy="42"
        rx="10"
        ry="11"
        transform="rotate(16 74 42)"
        fill="#1F1914"
        stroke={INK}
        strokeWidth="1.3"
      />

      {/* Fremen Spice-Blue Eye Accents */}
      {isHeroPose ? (
        <>
          <path d="M41 42C44 37 49 37 52 42" stroke="#FAF5EA" strokeWidth="2.7" strokeLinecap="round" />
          <path d="M68 42C71 37 76 37 79 42" stroke="#FAF5EA" strokeWidth="2.7" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M40 37L52 39.5" stroke="#D97706" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M80 37L68 39.5" stroke="#D97706" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="46.5" cy="42.5" r="4" fill="#E0F2FE" />
          <circle cx="73.5" cy="42.5" r="4" fill="#E0F2FE" />
          <circle cx="47" cy="42.5" r="2.1" fill="#0369A1" />
          <circle cx="73" cy="42.5" r="2.1" fill="#0369A1" />
          <circle cx="48.1" cy="41.2" r="1.1" fill="#FFFFFF" />
          <circle cx="74.1" cy="41.2" r="1.1" fill="#FFFFFF" />
        </>
      )}

      {/* Nose & Calm Confident Expression */}
      <path d="M55 48C55 45.5 65 45.5 65 48C65 51.5 61.5 54 60 54C58.5 54 55 51.5 55 48Z" fill="#1F1914" />
      {isHeroPose ? (
        <path d="M52 56C56 62 64 62 68 56Z" fill="#C2621A" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      ) : (
        <path
          d="M53.5 56.5C56 59.5 58.8 59.5 60 56.5C61.2 59.5 64 59.5 66.5 56.5"
          stroke={INK}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const ItalianFlagBadge: React.FC<{ className?: string }> = ({
  className = 'w-6 h-4',
}) => (
  <svg
    viewBox="0 0 24 16"
    className={`rounded-sm shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="0" y="0" width="8" height="16" fill="#15803D" />
    <rect x="8" y="0" width="8" height="16" fill="#FAF5EA" />
    <rect x="16" y="0" width="8" height="16" fill="#B91C1C" />
    <rect x="0.75" y="0.75" width="22.5" height="14.5" rx="1.5" stroke="#231B12" strokeWidth="1.2" fill="none" />
  </svg>
);

export const TreasureChestSvg: React.FC<{
  locked?: boolean;
  claimed?: boolean;
  ready?: boolean;
  className?: string;
}> = ({ locked = false, claimed = false, ready = false, className = 'w-24 h-24' }) => {
  const uid = React.useId().replace(/:/g, '');
  const auraId = `chestAura-${uid}`;
  const goldId = `chestGold-${uid}`;
  const woodId = `chestWood-${uid}`;
  const isReady = ready || (!locked && !claimed);
  const woodDark = locked ? '#475569' : '#6B2F0E';
  const woodMid = locked ? '#64748B' : '#9A4312';
  const woodLight = locked ? '#94A3B8' : '#C96320';
  const metalDark = locked ? '#334155' : '#92400E';
  const metalMid = locked ? '#94A3B8' : '#F59E0B';
  const metalLight = locked ? '#CBD5E1' : '#FDE68A';

  return (
    <svg
      viewBox="0 0 136 136"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${isReady ? 'animate-chest-path-eager' : claimed ? 'animate-chest-path-float' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={auraId} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={metalLight} />
          <stop offset="48%" stopColor={metalMid} />
          <stop offset="100%" stopColor={metalDark} />
        </linearGradient>
        <linearGradient id={woodId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={woodLight} />
          <stop offset="45%" stopColor={woodMid} />
          <stop offset="100%" stopColor={woodDark} />
        </linearGradient>
      </defs>

      <g transform="translate(4, 24)">
      {/* Warm pulsing golden halo for ready chests */}
      {isReady && (
        <ellipse
          cx="64"
          cy="62"
          rx="58"
          ry="46"
          fill={`url(#${auraId})`}
          className="animate-chest-path-aura"
        />
      )}

      {/* Grounded soft oval shadow pedestal */}
      <ellipse cx="64" cy="98" rx="46" ry="9" fill="#1E1810" fillOpacity={locked ? '0.18' : '0.28'} />
      {isReady && (
        <ellipse cx="64" cy="98" rx="34" ry="5.5" fill="#FBBF24" fillOpacity="0.32" />
      )}

      {/* Light beam rising out when claimed / opened */}
      {claimed && (
        <polygon points="28,50 100,50 112,2 16,2" fill="#FDE047" opacity="0.3" />
      )}

      {/* Chest base body */}
      <rect
        x="16"
        y="48"
        width="96"
        height="48"
        rx="10"
        fill={`url(#${woodId})`}
        stroke="#231B12"
        strokeWidth="3.2"
      />
      {/* Horizontal wood plank grooves */}
      <path
        d="M19 63H109M19 79H109"
        stroke={woodDark}
        strokeWidth="2"
        strokeOpacity="0.65"
      />
      {/* Vertical dark plank shadow bottom */}
      <rect x="19" y="83" width="90" height="11" rx="4" fill="#000000" fillOpacity="0.16" />

      {/* Inner gold coins / gems peeking out when opened */}
      {claimed && (
        <g>
          <rect x="23" y="42" width="82" height="12" rx="4" fill="#451A03" />
          <ellipse cx="44" cy="48" rx="11" ry="5.5" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
          <ellipse cx="66" cy="46" rx="13" ry="6.5" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />
          <ellipse cx="86" cy="48" rx="10" ry="5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          {/* Tiny ruby & emerald gems */}
          <polygon points="56,42 61,47 56,51 51,47" fill="#38BDF8" stroke="#0369A1" strokeWidth="1" />
          <polygon points="78,43 82,47 78,50 74,47" fill="#FB7185" stroke="#9F1239" strokeWidth="1" />
        </g>
      )}

      {/* Glowing crack seam when ready to open */}
      {isReady && (
        <rect x="20" y="46" width="88" height="6" rx="3" fill="#FEF08A" />
      )}

      {/* Lid: open upward when claimed, closed arched dome otherwise */}
      {claimed ? (
        <g transform="translate(0, -10) rotate(-14 20 48)">
          <path
            d="M14 48C14 24 28 16 64 16C100 16 114 24 114 48H14Z"
            fill={`url(#${woodId})`}
            stroke="#231B12"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <rect x="29" y="18" width="11" height="30" rx="2" fill={`url(#${goldId})`} stroke="#231B12" strokeWidth="2.4" />
          <rect x="88" y="18" width="11" height="30" rx="2" fill={`url(#${goldId})`} stroke="#231B12" strokeWidth="2.4" />
          <rect x="13" y="44" width="102" height="8" rx="3" fill={`url(#${goldId})`} stroke="#231B12" strokeWidth="2.4" />
        </g>
      ) : (
        <g>
          {/* Main arched lid */}
          <path
            d="M14 49C14 23 28 14 64 14C100 14 114 23 114 49H14Z"
            fill={`url(#${woodId})`}
            stroke="#231B12"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Curved specular gloss highlight along lid crest */}
          <path
            d="M28 28C38 21 52 19 64 19C76 19 90 21 100 28"
            stroke="#FFFFFF"
            strokeOpacity={locked ? '0.28' : '0.45'}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Lid golden straps */}
          <rect x="29" y="16" width="11" height="32" rx="2" fill={`url(#${goldId})`} stroke="#231B12" strokeWidth="2.4" />
          <rect x="88" y="16" width="11" height="32" rx="2" fill={`url(#${goldId})`} stroke="#231B12" strokeWidth="2.4" />
          {/* Rim band */}
          <rect x="12" y="44" width="104" height="9" rx="3.5" fill={`url(#${goldId})`} stroke="#231B12" strokeWidth="2.6" />
        </g>
      )}

      {/* Body vertical gold straps */}
      <rect x="29" y="51" width="11" height="45" rx="2" fill={`url(#${goldId})`} stroke="#231B12" strokeWidth="2.4" />
      <rect x="88" y="51" width="11" height="45" rx="2" fill={`url(#${goldId})`} stroke="#231B12" strokeWidth="2.4" />

      {/* Brass corner rivets */}
      {[
        [22, 57],
        [106, 57],
        [22, 87],
        [106, 87],
      ].map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="2.4"
          fill={metalLight}
          stroke="#231B12"
          strokeWidth="1.2"
        />
      ))}

      {/* Ornate center shield lock clasp */}
      {!claimed && (
        <g>
          <path
            d="M52 43H76V61C76 68 64 73 64 73C64 73 52 68 52 61V43Z"
            fill={`url(#${goldId})`}
            stroke="#231B12"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="64" cy="54" r="4.5" fill={isReady ? '#FEF08A' : '#1E1810'} stroke="#231B12" strokeWidth="1.8" />
          <path d="M64 58.5V64" stroke="#231B12" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {/* Twinkling star sparkles orbiting ready chest */}
      {isReady && (
        <g>
          <path
            d="M16 20L18 26L24 28L18 30L16 36L14 30L8 28L14 26Z"
            fill="#FEF08A"
            stroke="#B45309"
            strokeWidth="1.2"
            className="animate-chest-path-sparkle"
          />
          <path
            d="M112 16L114.5 23L122 25.5L114.5 28L112 35L109.5 28L102 25.5L109.5 23Z"
            fill="#FFFBEB"
            stroke="#D97706"
            strokeWidth="1.2"
            className="animate-chest-path-sparkle"
            style={{ animationDelay: '0.7s' }}
          />
          <path
            d="M64 2L65.5 7L71 8.5L65.5 10L64 15L62.5 10L57 8.5L62.5 7Z"
            fill="#FDE047"
            stroke="#B45309"
            strokeWidth="1"
            className="animate-chest-path-sparkle"
            style={{ animationDelay: '1.25s' }}
          />
        </g>
      )}

      {/* Subtle glint for locked chests */}
      {locked && (
        <path
          d="M100 22L101.5 26L105.5 27.5L101.5 29L100 33L98.5 29L94.5 27.5L98.5 26Z"
          fill="#E2E8F0"
          opacity="0.65"
        />
      )}

      {/* Frosty ice crust overlay on unclaimed chests in winter theme */}
      {!claimed && (
        <g className="winter-only pointer-events-none">
          <path
            d="M14 48C14 23 28 14 64 14C100 14 114 23 114 48C99 42 86 50 74 44C62 51 50 42 36 49C26 44 19 46 14 48Z"
            fill="#E0F2FE"
            fillOpacity={locked ? '0.68' : '0.45'}
            stroke="#7DD3FC"
            strokeWidth="2"
          />
          {locked && (
            <path
              d="M16 48H112V86C112 92 108 96 102 96H26C20 96 16 92 16 86V48Z"
              fill="#BAE6FD"
              fillOpacity="0.28"
            />
          )}
          <path
            d="M28 28L38 38L34 52 M86 24L78 39L88 49"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.88"
          />
        </g>
      )}
      </g>
    </svg>
  );
};

