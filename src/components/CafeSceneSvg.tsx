import type { ThemeMode } from '../types/course';
import type { CafeItemId } from '../utils/seasonPassLogic';

interface CafeSceneSvgProps {
  activeItems: CafeItemId[];
  lastToggledId?: CafeItemId | null;
  cafeTitle?: string;
  theme?: ThemeMode;
}

export function CafeSceneSvg({
  activeItems,
  lastToggledId = null,
  cafeTitle = 'Caffè Roma',
  theme = 'winter',
}: CafeSceneSvgProps) {
  const has = (id: CafeItemId) => activeItems.includes(id);
  const isWinter = theme === 'winter';

  // Exclusive per-slot picker so legacy saves with multiple variants never overlap
  const pickSlot = (ids: CafeItemId[]): CafeItemId | null =>
    ids.find((id) => has(id)) ?? null;

  const activeMachine = pickSlot(['ekspres_zloty', 'ekspres_miedz', 'ekspres_retro', 'ekspres_bialy', 'ekspres']);
  const activePastryTray = pickSlot(['taca_bomboloni', 'taca_owoce', 'rogaliki']);
  const activeDisplayCase = pickSlot(['witryna_makaroniki', 'witryna_ciast', 'witryna_gelato']);
  const activeGrinder = pickSlot(['zloty_mlynek', 'mlynek_retro', 'mlynek_stalowy']);
  const activeBackShelf = pickSlot(['regal_kawa', 'regal_filizanek', 'regal_syropy']);
  const activeMenuBoard = pickSlot(['menu_neon', 'menu_tablica', 'menu_drewno']);
  const activeWallPoster = pickSlot(['obraz_amalfi', 'obraz_wenecja', 'obraz_rzym']);
  const activeRadio = pickSlot(['gramofon', 'radio_vintage', 'glosnik_bialy']);
  const activeLeftPlant = pickSlot(['choinka_mala', 'monstera', 'roslina']);
  const activeRightPlant = pickSlot(['cytryna', 'choinka_srebrna', 'lawenda']);
  const activeLights = pickSlot(['zyrandol_mosiadz', 'lampki_zimowe', 'lampki']);
  const activeAwning = pickSlot(['parasol_szmaragd', 'parasol', 'parasol_lazur']);
  const activePet = pickSlot(['piesek_spioch', 'kot_spioch', 'kot_bialy']);
  const activeVehicle = pickSlot(['vespa', 'fiat_500', 'vespa_lazur']);

  const popCls = (id: CafeItemId | null) =>
    id !== null && lastToggledId === id ? 'animate-loot-pop' : undefined;
  const isMachinePop = activeMachine !== null && lastToggledId === activeMachine;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border-2 shadow-inner ${
        isWinter
          ? 'border-[#7DD3FC] bg-[#DFF1FE]'
          : 'border-[#D5C4A7] dark:border-[#3A3024] bg-[#F7ECDA] dark:bg-[#1B1510]'
      }`}
    >
      <svg
        viewBox="0 0 680 380"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Wnętrze włoskiej kawiarni z ${activeItems.length} aktywnymi dekoracjami`}
      >
        <defs>
          <linearGradient id="cafeWallV2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDF6E9" />
            <stop offset="65%" stopColor="#F4E5CE" />
            <stop offset="100%" stopColor="#E6D0AF" />
          </linearGradient>
          <linearGradient id="cafeSkyWarm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="58%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>
          <linearGradient id="cafeSkyWinter" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="52%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#EFF6FF" />
          </linearGradient>
          <linearGradient id="cafeCounterWood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8C542B" />
            <stop offset="55%" stopColor="#6E3E1C" />
            <stop offset="100%" stopColor="#4E2B12" />
          </linearGradient>
          <linearGradient id="marbleTop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#F3F4F6" />
            <stop offset="75%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E5E7EB" />
          </linearGradient>
          <linearGradient id="goldShineV2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#A16207" />
          </linearGradient>
          <linearGradient id="copperShine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="48%" stopColor="#C2410C" />
            <stop offset="100%" stopColor="#7C2D12" />
          </linearGradient>
          <linearGradient id="steelShine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="45%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="sunBeam" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="bulbGlowV2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <clipPath id="romanArchClip">
            <path d="M 222 214 L 222 108 A 118 86 0 0 1 458 108 L 458 214 Z" />
          </clipPath>
        </defs>

        {/* Warm plaster wall with subtle ceiling molding */}
        <rect x="0" y="0" width="680" height="270" fill="url(#cafeWallV2)" />
        <rect x="0" y="0" width="680" height="14" fill="#D9C19E" opacity="0.65" />
        <line x1="0" y1="14" x2="680" y2="14" stroke="#C4A67D" strokeWidth="2" />

        {/* Subtle terracotta brick pilasters flanking the window */}
        <rect x="196" y="14" width="22" height="256" fill="#DEC4A1" opacity="0.55" />
        <rect x="462" y="14" width="22" height="256" fill="#DEC4A1" opacity="0.55" />

        {/* Lower wainscoting wooden paneling */}
        <rect x="0" y="206" width="680" height="66" fill="#DDC29C" />
        <line x1="0" y1="206" x2="680" y2="206" stroke="#B69365" strokeWidth="3.5" />
        {[34, 96, 158, 522, 584, 646].map((px) => (
          <rect
            key={px}
            x={px - 22}
            y="218"
            width="44"
            height="42"
            rx="4"
            fill="none"
            stroke="#C6A67B"
            strokeWidth="2"
          />
        ))}

        {/* Checkered cream & terracotta café tile floor */}
        <rect x="0" y="272" width="680" height="108" fill="#C98156" />
        <g opacity="0.34">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => {
            const xTop = c * 76 - 40;
            return (
              <polygon
                key={`t1-${c}`}
                points={`${xTop},272 ${xTop + 38},272 ${xTop + 26 + (c - 4.5) * 6},308 ${xTop - 16 + (c - 4.5) * 6},308`}
                fill="#FAF5EA"
              />
            );
          })}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => {
            const xMid = c * 82 - 36;
            return (
              <polygon
                key={`t2-${c}`}
                points={`${xMid},308 ${xMid + 41},308 ${xMid + 28 + (c - 4.5) * 10},354 ${xMid - 18 + (c - 4.5) * 10},354`}
                fill={c % 2 === 0 ? '#FAF5EA' : '#9E5432'}
              />
            );
          })}
        </g>

        {/* Arched Roman window with stone surround */}
        <path
          d="M 210 218 L 210 106 A 130 94 0 0 1 470 106 L 470 218 Z"
          fill="#E8D7BE"
          stroke="#B99669"
          strokeWidth="4"
        />
        <g clipPath="url(#romanArchClip)">
          {/* Sky */}
          <rect x="218" y="20" width="244" height="200" fill={isWinter ? 'url(#cafeSkyWinter)' : 'url(#cafeSkyWarm)'} />
          {/* Soft clouds */}
          <g fill="#FFFFFF" opacity={isWinter ? 0.72 : 0.6}>
            <ellipse cx="272" cy="68" rx="28" ry="10" />
            <ellipse cx="290" cy="62" rx="18" ry="9" />
            <ellipse cx="412" cy="86" rx="24" ry="8" />
          </g>
          {/* Sun / Pale winter sun */}
          <circle cx="408" cy="66" r="21" fill={isWinter ? '#FEF9C3' : '#FDE68A'} opacity="0.92" />

          {/* Distant Roman dome & ochre buildings */}
          <path
            d="M 218 194 L 218 164 L 254 164 L 254 148 L 296 148 L 296 168 L 320 168 L 320 144 Q 350 106 380 144 L 380 166 L 414 166 L 414 150 L 462 150 L 462 194 Z"
            fill={isWinter ? '#CBD5E1' : '#E7BA8A'}
          />
          <rect x="347" y="108" width="6" height="12" rx="2" fill={isWinter ? '#94A3B8' : '#CA9565'} />
          {/* Tiny shuttered windows */}
          {[264, 278, 424, 438].map((wx) => (
            <rect key={wx} x={wx} y="160" width="7" height="11" rx="1.5" fill={isWinter ? '#475569' : '#9A5B32'} opacity="0.65" />
          ))}
          {/* Snow caps on Roman rooftops in winter */}
          {isWinter && (
            <g fill="#FFFFFF" opacity="0.9">
              <path d="M218 164H254V169H218Z" />
              <path d="M254 148H296V153H254Z" />
              <path d="M322 143 Q350 106 378 143 Q350 132 322 143 Z" />
              <path d="M414 150H462V155H414Z" />
            </g>
          )}
          {/* Cypress silhouettes */}
          <ellipse cx="276" cy="158" rx="8" ry="22" fill={isWinter ? '#1E5B4C' : '#3F6F42'} />
          <ellipse cx="436" cy="162" rx="7" ry="18" fill={isWinter ? '#194A3E' : '#346037'} />
          {/* Cobblestone street outside */}
          <rect x="218" y="190" width="244" height="24" fill={isWinter ? '#E2E8F0' : '#CBBBA4'} />

          {/* Vehicle outside window grounded on cobblestones (slot: window_vehicle) */}
          {activeVehicle === 'vespa' && (
            <g transform="translate(0, 10)" className={popCls(activeVehicle)}>
              <circle cx="288" cy="197" r="9.5" fill="#1C1917" />
              <circle cx="288" cy="197" r="4" fill="#E5E7EB" />
              <circle cx="342" cy="197" r="9.5" fill="#1C1917" />
              <circle cx="342" cy="197" r="4" fill="#E5E7EB" />
              <path
                d="M 276 192 Q 288 174 309 178 L 320 189 L 334 189 L 337 167 L 348 167 L 351 190 L 330 194 L 281 194 Z"
                fill="#DC2626"
                stroke="#7F1D1D"
                strokeWidth="1.5"
              />
              <rect x="291" y="172" width="19" height="6" rx="3" fill="#451A03" />
              <circle cx="350" cy="166" r="4" fill="#FEF08A" />
              <path d="M 336 165 L 328 156" stroke="#44403C" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
          {activeVehicle === 'vespa_lazur' && (
            <g transform="translate(0, 10)" className={popCls(activeVehicle)}>
              <circle cx="288" cy="197" r="9.5" fill="#1C1917" />
              <circle cx="288" cy="197" r="4" fill="#E5E7EB" />
              <circle cx="342" cy="197" r="9.5" fill="#1C1917" />
              <circle cx="342" cy="197" r="4" fill="#E5E7EB" />
              <path
                d="M 276 192 Q 288 174 309 178 L 320 189 L 334 189 L 337 167 L 348 167 L 351 190 L 330 194 L 281 194 Z"
                fill="#0EA5E9"
                stroke="#075985"
                strokeWidth="1.5"
              />
              <rect x="291" y="172" width="19" height="6" rx="3" fill="#78350F" />
              <circle cx="350" cy="166" r="4" fill="#FEF08A" />
              <path d="M 336 165 L 328 156" stroke="#44403C" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
          {activeVehicle === 'fiat_500' && (
            <g transform="translate(-18, 9)" className={popCls(activeVehicle)}>
              <path
                d="M 248 197 L 254 176 Q 272 162 298 165 L 315 178 L 322 197 Z"
                fill="#FACC15"
                stroke="#A16207"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M 263 178 Q 276 167 297 169 L 306 178 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.2" />
              <line x1="286" y1="168" x2="286" y2="178" stroke="#A16207" strokeWidth="1.5" />
              <circle cx="264" cy="197" r="9.5" fill="#1C1917" />
              <circle cx="264" cy="197" r="4" fill="#E5E7EB" />
              <circle cx="305" cy="197" r="9.5" fill="#1C1917" />
              <circle cx="305" cy="197" r="4" fill="#E5E7EB" />
              <circle cx="319" cy="184" r="3.5" fill="#FEF08A" stroke="#A16207" strokeWidth="1" />
              {isWinter && (
                <path d="M 262 169 Q 280 160 298 165 Q 282 166 262 169 Z" fill="#FFFFFF" opacity="0.95" />
              )}
            </g>
          )}

          {/* Falling snow outside the window in Winter theme */}
          {isWinter && (
            <g fill="#FFFFFF">
              {[
                [242, 74, 2.2], [268, 112, 1.8], [304, 58, 2.5], [338, 92, 1.7],
                [372, 64, 2.1], [396, 122, 2.4], [430, 80, 1.9], [446, 138, 1.8],
                [252, 146, 2], [318, 132, 2.1], [362, 148, 1.6], [414, 108, 2],
              ].map(([cx, cy, r], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={r}
                  opacity="0.86"
                  className="animate-cafe-twinkle"
                  style={{ animationDelay: `${i * 0.22}s` }}
                />
              ))}
            </g>
          )}

          {/* Diagonal soft sunlight shaft inside the arch */}
          <polygon points="222,22 390,22 320,214 222,214" fill="url(#sunBeam)" />
        </g>

        {/* Window mullions & frosted corners */}
        <path
          d="M 222 214 L 222 108 A 118 86 0 0 1 458 108 L 458 214 Z"
          fill="none"
          stroke="#6E4423"
          strokeWidth="9"
        />
        <line x1="340" y1="22" x2="340" y2="214" stroke="#6E4423" strokeWidth="4.5" />
        <line x1="222" y1="138" x2="458" y2="138" stroke="#6E4423" strokeWidth="4.5" />
        {/* Window sill */}
        <rect x="206" y="210" width="268" height="12" rx="4" fill="#5D371B" />
        {isWinter && (
          <path
            d="M214 210 C235 204, 255 210, 275 206 C295 204, 315 210, 340 207 C365 204, 395 210, 420 206 C440 204, 455 209, 466 210 Z"
            fill="#FFFFFF"
            opacity="0.88"
          />
        )}

        {/* Back-bar floating oak shelf (slot: back_shelf) */}
        {activeBackShelf === 'regal_filizanek' && (
          <g className={popCls(activeBackShelf)}>
            <rect x="28" y="160" width="138" height="8" rx="3" fill="#70421F" />
            <rect x="28" y="158" width="138" height="3" rx="1.5" fill="#9A6234" />
            <rect x="38" y="145" width="14" height="13" rx="3" fill="#BAE6FD" stroke="#0C4A6E" strokeWidth="1.4" />
            <rect x="56" y="145" width="14" height="13" rx="3" fill="#FDE68A" stroke="#92400E" strokeWidth="1.4" />
            <rect x="74" y="147" width="13" height="11" rx="2.5" fill="#FECDD3" stroke="#9F1239" strokeWidth="1.4" />
            <path d="M98 158L101 144H113L116 158Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1.4" />
            <path d="M101 144L98 134H116L113 144Z" fill="#E2E8F0" stroke="#334155" strokeWidth="1.4" />
            <rect x="105" y="129" width="4" height="5" rx="1" fill="#1E293B" />
            <rect x="128" y="137" width="22" height="21" rx="4" fill="#78350F" stroke="#451A03" strokeWidth="1.4" />
            <rect x="130" y="133" width="18" height="5" rx="2" fill="#D97706" />
          </g>
        )}
        {activeBackShelf === 'regal_syropy' && (
          <g className={popCls(activeBackShelf)}>
            <rect x="28" y="160" width="138" height="8" rx="3" fill="#70421F" />
            <rect x="28" y="158" width="138" height="3" rx="1.5" fill="#9A6234" />
            {[
              { x: 40, h: 25, color: '#F59E0B', cap: '#FAF5EA' },
              { x: 64, h: 28, color: '#78350F', cap: '#FEF08A' },
              { x: 88, h: 23, color: '#10B981', cap: '#FAF5EA' },
              { x: 112, h: 27, color: '#E11D48', cap: '#FEF08A' },
              { x: 136, h: 22, color: '#8B5CF6', cap: '#FAF5EA' },
            ].map((b) => (
              <g key={b.x}>
                <rect x={b.x} y={158 - b.h} width="14" height={b.h} rx="3.5" fill={b.color} stroke="#3E200B" strokeWidth="1.3" />
                <rect x={b.x + 2} y={158 - b.h + 7} width="10" height="7" rx="1" fill="#FAF5EA" opacity="0.88" />
                <rect x={b.x + 4} y={158 - b.h - 6} width="6" height="6" rx="1" fill={b.cap} stroke="#3E200B" strokeWidth="1" />
              </g>
            ))}
          </g>
        )}
        {activeBackShelf === 'regal_kawa' && (
          <g className={popCls(activeBackShelf)}>
            <rect x="28" y="160" width="138" height="8" rx="3" fill="#5C3415" />
            <rect x="28" y="158" width="138" height="3" rx="1.5" fill="#8C542B" />
            <rect x="36" y="134" width="22" height="24" rx="4" fill="#0F766E" stroke="#134E4A" strokeWidth="1.4" />
            <rect x="36" y="130" width="22" height="6" rx="2" fill="#F59E0B" />
            <rect x="64" y="137" width="20" height="21" rx="4" fill="#92400E" stroke="#451A03" strokeWidth="1.4" />
            <rect x="64" y="133" width="20" height="5" rx="2" fill="#FDE68A" />
            <path d="M96 158L102 142L96 129H116L110 142L116 158Z" fill="#E0F2FE" fillOpacity="0.85" stroke="#475569" strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="98" y="139" width="16" height="6" rx="1.5" fill="#D97706" />
            <rect x="128" y="132" width="24" height="26" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
            <rect x="128" y="128" width="24" height="5" rx="2" fill="#EAB308" />
          </g>
        )}

        {/* Awning above window (slot: awning) */}
        {activeAwning && (() => {
          const palette =
            activeAwning === 'parasol_lazur'
              ? { stripe: '#0284C7', alt: '#FFFFFF', border: '#0369A1', trim: '#075985' }
              : activeAwning === 'parasol_szmaragd'
                ? { stripe: '#047857', alt: '#FEF3C7', border: '#065F46', trim: '#CA8A04' }
                : { stripe: '#C2410C', alt: '#FAF5EA', border: '#9A3412', trim: '#7C2D12' };
          return (
            <g className={popCls(activeAwning)}>
              <path d="M 196 34 L 484 34 L 502 68 L 178 68 Z" fill={palette.alt} stroke={palette.border} strokeWidth="2" strokeLinejoin="round" />
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
                const x0 = 196 + idx * 36;
                const xBottom = 178 + idx * 40.5;
                return (
                  <path
                    key={idx}
                    d={`M ${x0} 34 L ${x0 + 36} 34 L ${xBottom + 40.5} 68 L ${xBottom} 68 Z`}
                    fill={idx % 2 === 0 ? palette.stripe : palette.alt}
                  />
                );
              })}
              <path d="M 178 68 L 502 68" stroke={palette.trim} strokeWidth="2.5" />
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
                <circle
                  key={idx}
                  cx={198.25 + idx * 40.5}
                  cy={68}
                  r={10.5}
                  fill={idx % 2 === 0 ? palette.stripe : palette.alt}
                  stroke={palette.trim}
                  strokeWidth="1.4"
                />
              ))}
              {isWinter && (
                <path
                  d="M192 34 C232 25, 272 36, 312 27 C350 22, 390 34, 430 27 C458 23, 476 32, 488 34 L484 42 L196 42 Z"
                  fill="#FFFFFF"
                  opacity="0.95"
                />
              )}
            </g>
          );
        })()}

        {/* Ceiling lighting (slot: lights) */}
        {activeLights === 'lampki' && (
          <g className={popCls(activeLights)}>
            <path d="M 10 22 Q 170 72 340 24 Q 510 72 670 22" fill="none" stroke="#44403C" strokeWidth="2.5" />
            {[58, 118, 178, 240, 440, 502, 562, 622].map((bx, i) => {
              const by = i < 4 ? 41 + Math.sin(i * 0.9) * 10 : 42 + Math.sin((i - 4) * 0.9) * 10;
              return (
                <g key={bx} className="animate-cafe-twinkle" style={{ animationDelay: `${i * 0.25}s` }}>
                  <circle cx={bx} cy={by + 7} r="16" fill="url(#bulbGlowV2)" />
                  <rect x={bx - 2} y={by - 1} width="4" height="5" fill="#44403C" />
                  <circle cx={bx} cy={by + 7} r="5.5" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1" />
                </g>
              );
            })}
          </g>
        )}
        {activeLights === 'lampki_zimowe' && (
          <g className={popCls(activeLights)}>
            <path d="M 10 22 Q 95 44 178 24" fill="none" stroke="#0369A1" strokeWidth="2.4" />
            <path d="M 502 24 Q 585 44 670 22" fill="none" stroke="#0369A1" strokeWidth="2.4" />
            {[46, 98, 150, 530, 582, 634].map((bx, i) => {
              const by = 27 + (i === 1 || i === 4 ? 7 : 2);
              return (
                <g key={bx} className="animate-cafe-twinkle" style={{ animationDelay: `${i * 0.22}s` }}>
                  <circle cx={bx} cy={by + 8} r="14" fill="#7DD3FC" fillOpacity="0.34" />
                  <polygon
                    points={`${bx},${by} ${bx + 2.4},${by + 5} ${bx + 7.5},${by + 5.5} ${bx + 3.5},${by + 9} ${bx + 5},${by + 14} ${bx},${by + 11} ${bx - 5},${by + 14} ${bx - 3.5},${by + 9} ${bx - 7.5},${by + 5.5} ${bx - 2.4},${by + 5}`}
                    fill="#E0F2FE"
                    stroke="#0284C7"
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}
          </g>
        )}
        {activeLights === 'zyrandol_mosiadz' && (
          <g className={popCls(activeLights)}>
            {[
              { x: 264, drop: 102 },
              { x: 340, drop: 112 },
              { x: 416, drop: 102 },
            ].map((p) => (
              <g key={p.x}>
                <line x1={p.x} y1="68" x2={p.x} y2={p.drop - 8} stroke="#44403C" strokeWidth="2.4" />
                <polygon
                  points={`${p.x - 16},${p.drop + 4} ${p.x + 16},${p.drop + 4} ${p.x + 36},${p.drop + 54} ${p.x - 36},${p.drop + 54}`}
                  fill="#FEF08A"
                  opacity="0.14"
                />
                <path
                  d={`M ${p.x - 18} ${p.drop + 4} C ${p.x - 18} ${p.drop - 14}, ${p.x + 18} ${p.drop - 14}, ${p.x + 18} ${p.drop + 4} Z`}
                  fill="url(#goldShineV2)"
                  stroke="#713F12"
                  strokeWidth="1.6"
                />
                <circle cx={p.x} cy={p.drop + 5} r="4.5" fill="#FEF9C3" />
              </g>
            ))}
          </g>
        )}

        {/* Left menu board (slot: menu_board) */}
        {activeMenuBoard === 'menu_tablica' && (
          <g className={popCls(activeMenuBoard)}>
            <rect x="34" y="42" width="128" height="78" rx="8" fill="#6E4423" stroke="#451A03" strokeWidth="2" />
            <rect x="42" y="50" width="112" height="62" rx="4" fill="#23201E" />
            <text x="98" y="65" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="800" fontFamily="Outfit, sans-serif">
              MENU
            </text>
            <line x1="64" y1="70" x2="132" y2="70" stroke="#A8A29E" strokeWidth="1" />
            <text x="52" y="83" fill="#F5F5F4" fontSize="9" fontWeight="600">Espresso · 2€</text>
            <text x="52" y="95" fill="#F5F5F4" fontSize="9" fontWeight="600">Cappuccino · 3€</text>
            <text x="52" y="107" fill="#F5F5F4" fontSize="9" fontWeight="600">Cornetto · 2€</text>
          </g>
        )}
        {activeMenuBoard === 'menu_drewno' && (
          <g className={popCls(activeMenuBoard)}>
            <rect x="34" y="42" width="128" height="78" rx="8" fill="#B47B48" stroke="#6E4423" strokeWidth="2.2" />
            <rect x="42" y="50" width="112" height="62" rx="4" fill="#FAF5EA" stroke="#9A6234" strokeWidth="1.2" />
            <circle cx="47" cy="55" r="2.2" fill="#EAB308" />
            <circle cx="149" cy="55" r="2.2" fill="#EAB308" />
            <text x="98" y="66" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="800" fontFamily="Outfit, sans-serif">
              CAFFÈ
            </text>
            <line x1="62" y1="71" x2="134" y2="71" stroke="#C89B6E" strokeWidth="1.2" />
            <text x="52" y="84" fill="#5C3415" fontSize="9" fontWeight="700">Latte · 3.50€</text>
            <text x="52" y="96" fill="#5C3415" fontSize="9" fontWeight="700">Macchiato · 2.50€</text>
            <text x="52" y="107" fill="#5C3415" fontSize="9" fontWeight="700">Tiramisu · 4€</text>
          </g>
        )}
        {activeMenuBoard === 'menu_neon' && (
          <g className={popCls(activeMenuBoard)}>
            <rect x="34" y="42" width="128" height="78" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.8" />
            <rect x="41" y="49" width="114" height="64" rx="6" fill="none" stroke="#FDE047" strokeWidth="1.8" opacity="0.88" />
            <text
              x="98"
              y="77"
              textAnchor="middle"
              fill="#7DD3FC"
              fontSize="19"
              fontWeight="900"
              fontFamily="Outfit, sans-serif"
              letterSpacing="1.5"
              className="animate-cafe-twinkle"
            >
              CAFFÈ
            </text>
            <line x1="58" y1="86" x2="138" y2="86" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
            <text x="98" y="101" textAnchor="middle" fill="#FEF08A" fontSize="9.5" fontWeight="800" letterSpacing="2">
              APERTO · OPEN
            </text>
          </g>
        )}

        {/* Right framed travel poster (slot: wall_poster) */}
        {activeWallPoster === 'obraz_rzym' && (
          <g className={popCls(activeWallPoster)}>
            <rect x="518" y="40" width="124" height="80" rx="8" fill="#6E4423" stroke="#451A03" strokeWidth="2" />
            <rect x="526" y="48" width="108" height="64" rx="4" fill="#FDE68A" />
            <circle cx="580" cy="76" r="20" fill="#EA580C" opacity="0.88" />
            <path d="M 544 100 L 544 82 L 560 82 L 560 75 L 614 75 L 614 100 Z" fill="#FEF3C7" />
            {[550, 563, 576, 589, 602].map((ax) => (
              <rect key={ax} x={ax} y="85" width="6.5" height="9" rx="3" fill="#9A3412" />
            ))}
            <text x="580" y="109" textAnchor="middle" fill="#7C2D12" fontSize="9.5" fontWeight="800" letterSpacing="2">
              ROMA
            </text>
          </g>
        )}
        {activeWallPoster === 'obraz_wenecja' && (
          <g className={popCls(activeWallPoster)}>
            <rect x="518" y="40" width="124" height="80" rx="8" fill="#0F2740" stroke="#082F49" strokeWidth="2" />
            <rect x="526" y="48" width="108" height="64" rx="4" fill="#7DD3FC" />
            <circle cx="604" cy="61" r="9.5" fill="#FEF9C3" />
            <rect x="526" y="83" width="108" height="29" fill="#0284C7" />
            <rect x="536" y="61" width="22" height="22" fill="#FECDD3" stroke="#9F1239" strokeWidth="1" />
            <rect x="572" y="56" width="14" height="27" fill="#FDE68A" stroke="#92400E" strokeWidth="1" />
            <path d="M 544 90 Q 580 99 618 84 L 613 89 Q 580 103 547 93 Z" fill="#1C1917" />
            <text x="580" y="109" textAnchor="middle" fill="#E0F2FE" fontSize="9" fontWeight="800" letterSpacing="2">
              VENEZIA
            </text>
          </g>
        )}
        {activeWallPoster === 'obraz_amalfi' && (
          <g className={popCls(activeWallPoster)}>
            <rect x="518" y="40" width="124" height="80" rx="8" fill="#0369A1" stroke="#0C4A6E" strokeWidth="2" />
            <rect x="526" y="48" width="108" height="64" rx="4" fill="#38BDF8" />
            <rect x="526" y="89" width="108" height="23" fill="#0284C7" />
            <path d="M 526 89 L 526 64 L 560 71 L 578 89 Z" fill="#FDBA74" />
            <rect x="534" y="68" width="12" height="9" fill="#FEF08A" />
            <rect x="548" y="74" width="11" height="9" fill="#FDA4AF" />
            <ellipse cx="600" cy="73" rx="14" ry="10.5" fill="#FDE047" stroke="#A16207" strokeWidth="1.4" />
            <ellipse cx="614" cy="61" rx="9" ry="4.5" transform="rotate(-30 614 61)" fill="#16A34A" />
            <text x="580" y="109" textAnchor="middle" fill="#FEF08A" fontSize="9.5" fontWeight="800" letterSpacing="2">
              AMALFI
            </text>
          </g>
        )}

        {/* Wooden café sign plaque above window */}
        <g>
          <rect x="270" y="8" width="140" height="24" rx="7" fill="#5C3415" stroke="#3E200B" strokeWidth="2" />
          <text
            x="340"
            y="24"
            textAnchor="middle"
            fill="#FEF3C7"
            fontSize="12"
            fontWeight="800"
            fontFamily="Outfit, sans-serif"
            letterSpacing="1"
          >
            {cafeTitle.toUpperCase()}
          </text>
        </g>

        {/* Left potted plant (slot: left_plant) */}
        {activeLeftPlant === 'roslina' && (
          <g className={popCls(activeLeftPlant)}>
            <g className="animate-cafe-plant">
              <path d="M 48 258 Q 46 218 50 198" stroke="#78350F" strokeWidth="5.5" fill="none" />
              <ellipse cx="34" cy="200" rx="15" ry="8" transform="rotate(-24 34 200)" fill="#4D7C0F" />
              <ellipse cx="64" cy="198" rx="16" ry="8" transform="rotate(22 64 198)" fill="#65A30D" />
              <ellipse cx="49" cy="188" rx="15" ry="9" fill="#3F6212" />
              <ellipse cx="38" cy="214" rx="12" ry="6" transform="rotate(-14 38 214)" fill="#65A30D" />
              <ellipse cx="60" cy="212" rx="11" ry="6" transform="rotate(18 60 212)" fill="#4D7C0F" />
            </g>
            <path d="M 28 248 L 68 248 L 61 298 L 35 298 Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="1.5" />
            <rect x="24" y="242" width="48" height="9" rx="3" fill="#EA580C" />
          </g>
        )}
        {activeLeftPlant === 'monstera' && (
          <g className={popCls(activeLeftPlant)}>
            <g className="animate-cafe-plant">
              <path d="M 48 250 V 202 M 48 232 L 26 206 M 48 228 L 70 205" stroke="#166534" strokeWidth="3.5" strokeLinecap="round" />
              <ellipse cx="26" cy="205" rx="16" ry="11" transform="rotate(-28 26 205)" fill="#16A34A" stroke="#14532D" strokeWidth="1.2" />
              <ellipse cx="70" cy="205" rx="16" ry="11" transform="rotate(28 70 205)" fill="#15803D" stroke="#14532D" strokeWidth="1.2" />
              <ellipse cx="48" cy="193" rx="17" ry="12" fill="#22C55E" stroke="#14532D" strokeWidth="1.2" />
            </g>
            <rect x="28" y="246" width="40" height="52" rx="6" fill="#FAF5EA" stroke="#A8A29E" strokeWidth="1.8" />
            {[36, 44, 52, 60].map((lx) => (
              <line key={lx} x1={lx} y1="250" x2={lx} y2="294" stroke="#D6D3D1" strokeWidth="2" />
            ))}
          </g>
        )}
        {activeLeftPlant === 'choinka_mala' && (
          <g className={popCls(activeLeftPlant)}>
            <polygon points="18,252 48,200 78,252" fill="#166534" stroke="#14532D" strokeWidth="1.5" />
            <polygon points="22,226 48,180 74,226" fill="#15803D" stroke="#14532D" strokeWidth="1.5" />
            <polygon points="28,204 48,164 68,204" fill="#22C55E" stroke="#14532D" strokeWidth="1.5" />
            <circle cx="38" cy="238" r="3.5" fill="#FDE047" className="animate-cafe-twinkle" />
            <circle cx="58" cy="228" r="3.5" fill="#FB7185" className="animate-cafe-twinkle" style={{ animationDelay: '0.4s' }} />
            <circle cx="46" cy="208" r="3" fill="#38BDF8" className="animate-cafe-twinkle" style={{ animationDelay: '0.7s' }} />
            <circle cx="48" cy="162" r="5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.4" />
            <path d="M 30 250 L 66 250 L 60 298 L 36 298 Z" fill="#991B1B" stroke="#450A0A" strokeWidth="1.5" />
          </g>
        )}

        {/* Right potted plant (slot: right_plant) */}
        {activeRightPlant === 'cytryna' && (
          <g className={popCls(activeRightPlant)}>
            <g className="animate-cafe-plant">
              <path d="M 628 256 V 202" stroke="#78350F" strokeWidth="5.5" />
              <circle cx="628" cy="198" r="26" fill="#15803D" />
              <circle cx="614" cy="206" r="14" fill="#16A34A" />
              <circle cx="642" cy="204" r="13" fill="#166534" />
              <ellipse cx="618" cy="192" rx="6" ry="4.5" fill="#FDE047" />
              <ellipse cx="638" cy="186" rx="5.5" ry="4" fill="#FACC15" />
              <ellipse cx="636" cy="206" rx="5.5" ry="4" fill="#FDE047" />
            </g>
            <path d="M 608 248 L 648 248 L 641 298 L 615 298 Z" fill="#0284C7" stroke="#075985" strokeWidth="1.5" />
            <rect x="604" y="242" width="48" height="9" rx="3" fill="#38BDF8" />
          </g>
        )}
        {activeRightPlant === 'lawenda' && (
          <g className={popCls(activeRightPlant)}>
            <g className="animate-cafe-plant">
              <path d="M614 246L606 196M628 246V184M642 246L650 198M621 246L616 206M635 246L640 206" stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" />
              <ellipse cx="606" cy="196" rx="6" ry="14" fill="#A855F7" />
              <ellipse cx="628" cy="185" rx="7" ry="16" fill="#9333EA" />
              <ellipse cx="650" cy="198" rx="6" ry="14" fill="#A855F7" />
              <ellipse cx="616" cy="206" rx="5.5" ry="12" fill="#C084FC" />
              <ellipse cx="640" cy="206" rx="5.5" ry="12" fill="#C084FC" />
            </g>
            <path d="M 608 248 L 648 248 L 641 298 L 615 298 Z" fill="#F5F5F4" stroke="#A8A29E" strokeWidth="1.5" />
            <rect x="604" y="242" width="48" height="9" rx="3" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="1.2" />
          </g>
        )}
        {activeRightPlant === 'choinka_srebrna' && (
          <g className={popCls(activeRightPlant)}>
            <polygon points="598,252 628,200 658,252" fill="#0E7490" stroke="#164E63" strokeWidth="1.5" />
            <polygon points="602,226 628,180 654,226" fill="#0891B2" stroke="#164E63" strokeWidth="1.5" />
            <polygon points="608,204 628,164 648,204" fill="#67E8F9" stroke="#0E7490" strokeWidth="1.5" />
            <polygon points="614,190 628,166 642,190 628,183" fill="#FFFFFF" opacity="0.88" />
            <circle cx="618" cy="236" r="3" fill="#FFFFFF" className="animate-cafe-twinkle" />
            <circle cx="639" cy="224" r="3" fill="#E0F2FE" className="animate-cafe-twinkle" style={{ animationDelay: '0.5s' }} />
            <circle cx="628" cy="162" r="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.4" />
            <path d="M 610 250 L 646 250 L 640 298 L 616 298 Z" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.5" />
          </g>
        )}

        {/* Window sill pet (slot: window_pet) — resting cleanly on the sill clear of the pastry cloche */}
        {activePet === 'kot_spioch' && (
          <g transform="translate(64, 9)" className={popCls(activePet)}>
            <ellipse cx="322" cy="188" rx="23" ry="11" fill="#EA580C" />
            <circle cx="303" cy="184" r="9.5" fill="#F97316" />
            <polygon points="296,177 299,169 304,176" fill="#EA580C" />
            <polygon points="305,176 310,169 312,178" fill="#EA580C" />
            <path d="M 298 185 Q 301 187 303 185" stroke="#451A03" strokeWidth="1.6" fill="none" />
            <path d="M 305 185 Q 307 187 309 185" stroke="#451A03" strokeWidth="1.6" fill="none" />
            <path d="M 343 189 Q 353 184 347 177" stroke="#C2410C" strokeWidth="4" strokeLinecap="round" fill="none" />
            <text x="325" y="168" fill="#78350F" fontSize="10" fontWeight="800" className="animate-cafe-twinkle">
              zZz
            </text>
          </g>
        )}
        {activePet === 'kot_bialy' && (
          <g transform="translate(64, 9)" className={popCls(activePet)}>
            <ellipse cx="322" cy="188" rx="23" ry="11" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
            <circle cx="303" cy="184" r="9.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
            <polygon points="296,177 299,169 304,176" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
            <polygon points="305,176 310,169 312,178" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
            <path d="M 298 185 Q 301 187 303 185" stroke="#0F2740" strokeWidth="1.6" fill="none" />
            <path d="M 305 185 Q 307 187 309 185" stroke="#0F2740" strokeWidth="1.6" fill="none" />
            <path d="M 297 192 Q 304 195 312 191" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
            <path d="M 343 189 Q 353 184 347 177" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" fill="none" />
            <text x="325" y="168" fill="#0369A1" fontSize="10" fontWeight="800" className="animate-cafe-twinkle">
              zZz
            </text>
          </g>
        )}
        {activePet === 'piesek_spioch' && (
          <g transform="translate(64, 9)" className={popCls(activePet)}>
            <ellipse cx="322" cy="188" rx="22" ry="11" fill="#D97706" stroke="#78350F" strokeWidth="1.4" />
            <ellipse cx="322" cy="192" rx="15" ry="5" fill="#FEF3C7" />
            <circle cx="301" cy="183" r="10" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
            <ellipse cx="301" cy="187" rx="5.5" ry="4" fill="#FEF3C7" />
            <ellipse cx="294" cy="172" rx="3.5" ry="6.5" transform="rotate(-18 294 172)" fill="#B45309" />
            <ellipse cx="308" cy="172" rx="3.5" ry="6.5" transform="rotate(18 308 172)" fill="#B45309" />
            <circle cx="301" cy="186" r="1.8" fill="#231B12" />
            <path d="M 296 182 Q 298.5 184 300 182" stroke="#231B12" strokeWidth="1.4" fill="none" />
            <path d="M 302 182 Q 304 184 306 182" stroke="#231B12" strokeWidth="1.4" fill="none" />
            <text x="326" y="168" fill="#92400E" fontSize="10" fontWeight="800" className="animate-cafe-twinkle">
              zZz
            </text>
          </g>
        )}

        {/* Right wall shelf music device — clear above grinder (slot: radio) */}
        {activeRadio === 'radio_vintage' && (
          <g className={popCls(activeRadio)}>
            <rect x="512" y="160" width="90" height="7" rx="2.5" fill="#70421F" />
            <path d="M 580 136 L 591 123" stroke="#44403C" strokeWidth="2" strokeLinecap="round" />
            <rect x="528" y="132" width="54" height="28" rx="5" fill="#9A6234" stroke="#451A03" strokeWidth="1.8" />
            <rect x="533" y="138" width="26" height="16" rx="3" fill="#3E200B" />
            <line x1="536" y1="143" x2="556" y2="143" stroke="#D6B58B" strokeWidth="1.2" />
            <line x1="536" y1="147" x2="556" y2="147" stroke="#D6B58B" strokeWidth="1.2" />
            <line x1="536" y1="150.5" x2="556" y2="150.5" stroke="#D6B58B" strokeWidth="1.2" />
            <rect x="563" y="138" width="13" height="6" rx="1.5" fill="#FEF3C7" />
            <circle cx="569.5" cy="150" r="4" fill="#F59E0B" />
            <text x="514" y="136" fill="#7C2D12" fontSize="13" fontWeight="900" className="animate-cafe-twinkle">♪</text>
          </g>
        )}
        {activeRadio === 'gramofon' && (
          <g className={popCls(activeRadio)}>
            <rect x="512" y="160" width="90" height="7" rx="2.5" fill="#70421F" />
            <rect x="534" y="146" width="46" height="14" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="1.6" />
            <ellipse cx="557" cy="145" rx="16" ry="3.5" fill="#1C1917" />
            <ellipse cx="557" cy="145" rx="5" ry="1.2" fill="#F59E0B" />
            <path d="M567 145C572 138 567 130 558 128" stroke="#B45309" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M558 131L534 120Q540 134 553 139Z" fill="url(#goldShineV2)" stroke="#713F12" strokeWidth="1.5" strokeLinejoin="round" />
            <text x="516" y="132" fill="#B45309" fontSize="14" fontWeight="900" className="animate-cafe-twinkle">♫</text>
          </g>
        )}
        {activeRadio === 'glosnik_bialy' && (
          <g className={popCls(activeRadio)}>
            <rect x="512" y="160" width="90" height="7" rx="2.5" fill="#70421F" />
            <rect x="536" y="130" width="42" height="30" rx="7" fill="#F8FAFC" stroke="#0F2740" strokeWidth="1.8" />
            <circle cx="557" cy="146" r="9" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
            <circle cx="557" cy="146" r="3.5" fill="#0284C7" />
            <circle cx="557" cy="133.5" r="1.5" fill="#38BDF8" className="animate-cafe-twinkle" />
            <text x="516" y="138" fill="#0284C7" fontSize="13" fontWeight="900" className="animate-cafe-twinkle">♪</text>
          </g>
        )}

        {/* Main fluted walnut espresso bar with veined Carrara marble countertop */}
        <g>
          {/* Base shadow */}
          <ellipse cx="340" cy="336" rx="250" ry="11" fill="#3B1F0F" opacity="0.28" />
          {/* Counter cabinet */}
          <rect x="88" y="256" width="504" height="78" rx="8" fill="url(#cafeCounterWood)" stroke="#3E200B" strokeWidth="2" />
          {/* Fluted wood vertical slats */}
          <g stroke="#4E2B12" strokeWidth="2.5" opacity="0.58">
            {Array.from({ length: 24 }, (_, idx) => {
              const x = 108 + idx * 20;
              return <line key={x} x1={x} y1="266" x2={x} y2="322" />;
            })}
          </g>
          {/* Brass footrail */}
          <rect x="110" y="321" width="460" height="5" rx="2.5" fill="#D97706" opacity="0.85" />
          {/* Marble countertop */}
          <rect x="78" y="244" width="524" height="16" rx="6" fill="url(#marbleTop)" stroke="#CBD5E1" strokeWidth="1.8" />
          <path d="M120 247L158 258M290 246L318 259M470 247L512 257" stroke="#94A3B8" strokeWidth="1.2" opacity="0.45" />
        </g>

        {/* --- 5 DISTINCT HERO ESPRESSO MACHINES (exclusive slot on left-center counter) --- */}
        {activeMachine === 'ekspres' && (
          <g className={isMachinePop ? 'animate-loot-pop' : undefined}>
            <rect x="114" y="182" width="100" height="62" rx="8" fill="url(#steelShine)" stroke="#334155" strokeWidth="2.2" />
            <rect x="124" y="191" width="80" height="24" rx="4" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
            <circle cx="144" cy="203" r="6" fill="#FFFFFF" stroke="#334155" strokeWidth="1.5" />
            <circle cx="164" cy="203" r="6" fill="#FFFFFF" stroke="#334155" strokeWidth="1.5" />
            <circle cx="186" cy="203" r="4.5" fill="#DC2626" />
            <rect x="148" y="220" width="22" height="8" rx="2" fill="#1E293B" />
            <path d="M170 224H188" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <rect x="122" y="236" width="84" height="7" rx="2" fill="#1E293B" />
            <rect x="152" y="229" width="12" height="8" rx="2" fill="#FAF5EA" />
            <path d="M186 177 Q182 165 188 156" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" fill="none" className="animate-cafe-steam" />
          </g>
        )}

        {activeMachine === 'ekspres_bialy' && (
          <g className={isMachinePop ? 'animate-loot-pop' : undefined}>
            <rect x="114" y="182" width="100" height="62" rx="10" fill="#F8FAFC" stroke="#0F2740" strokeWidth="2.2" />
            <rect x="122" y="190" width="84" height="22" rx="5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.6" />
            <rect x="128" y="195" width="72" height="4" rx="2" fill="#38BDF8" />
            <circle cx="144" cy="206" r="4" fill="#0284C7" />
            <circle cx="184" cy="206" r="4" fill="#0284C7" />
            <rect x="148" y="220" width="22" height="8" rx="2" fill="#334155" />
            <path d="M170 224H188" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
            <rect x="122" y="236" width="84" height="7" rx="2" fill="#CBD5E1" />
            <rect x="152" y="228" width="13" height="9" rx="2" fill="#FFFFFF" stroke="#0F2740" strokeWidth="1.2" />
            <path d="M186 176 Q182 164 188 154" stroke="#E0F2FE" strokeWidth="2.6" strokeLinecap="round" fill="none" className="animate-cafe-steam" />
          </g>
        )}

        {activeMachine === 'ekspres_retro' && (
          <g className={isMachinePop ? 'animate-loot-pop' : undefined}>
            <path d="M114 214 C114 180 134 170 164 170 C194 170 214 180 214 214 V244 H114 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.4" />
            <circle cx="164" cy="166" r="6" fill="url(#goldShineV2)" stroke="#78350F" strokeWidth="1.5" />
            <rect x="122" y="196" width="84" height="18" rx="4" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.6" />
            <circle cx="144" cy="205" r="5.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="1.4" />
            <circle cx="184" cy="205" r="5.5" fill="#FFFFFF" stroke="#78350F" strokeWidth="1.4" />
            {/* Iconic lever */}
            <path d="M198 188 L222 168" stroke="#FBBF24" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="224" cy="166" r="5" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
            <rect x="122" y="235" width="84" height="8" rx="2" fill="#44403C" />
            <rect x="155" y="226" width="16" height="10" rx="2.5" fill="#FAF5EA" stroke="#7F1D1D" strokeWidth="1.3" />
            <path d="M128 190 Q138 178 156 177" stroke="#FCA5A5" strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
            <path d="M180 162 Q176 150 182 142" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" fill="none" className="animate-cafe-steam" />
          </g>
        )}

        {activeMachine === 'ekspres_miedz' && (
          <g className={isMachinePop ? 'animate-loot-pop' : undefined}>
            <rect x="108" y="178" width="112" height="66" rx="8" fill="url(#copperShine)" stroke="#431407" strokeWidth="2.4" />
            <rect x="116" y="186" width="96" height="24" rx="4" fill="#FFEDD5" stroke="#9A3412" strokeWidth="1.6" />
            <circle cx="138" cy="198" r="6.5" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="1.5" />
            <circle cx="190" cy="198" r="6.5" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="1.5" />
            {/* Walnut side cheeks */}
            <rect x="106" y="192" width="7" height="44" rx="2" fill="#78350F" />
            <rect x="215" y="192" width="7" height="44" rx="2" fill="#78350F" />
            {/* Dual portafilters */}
            <rect x="130" y="218" width="22" height="8" rx="2" fill="#451A03" />
            <rect x="174" y="218" width="22" height="8" rx="2" fill="#451A03" />
            <rect x="118" y="236" width="92" height="7" rx="2" fill="#431407" />
            <rect x="135" y="227" width="12" height="9" rx="2" fill="#FAF5EA" />
            <rect x="179" y="227" width="12" height="9" rx="2" fill="#FAF5EA" />
            <path d="M164 172 Q160 160 166 150" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" fill="none" className="animate-cafe-steam" />
          </g>
        )}

        {activeMachine === 'ekspres_zloty' && (
          <g className={isMachinePop ? 'animate-loot-pop' : undefined}>
            <rect x="104" y="176" width="120" height="68" rx="9" fill="url(#goldShineV2)" stroke="#713F12" strokeWidth="2.6" />
            <path d="M144 176 L149 160 L158 168 L164 156 L170 168 L179 160 L184 176 Z" fill="#FEF08A" stroke="#713F12" strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="114" y="186" width="100" height="22" rx="4" fill="#FEF9C3" stroke="#A16207" strokeWidth="1.6" />
            <circle cx="136" cy="197" r="6" fill="#FFFFFF" stroke="#A16207" strokeWidth="1.5" />
            <circle cx="164" cy="197" r="6.8" fill="#FEF08A" stroke="#A16207" strokeWidth="1.5" />
            <circle cx="192" cy="197" r="6" fill="#FFFFFF" stroke="#A16207" strokeWidth="1.5" />
            <rect x="114" y="232" width="100" height="10" rx="2.5" fill="#FAF5EA" stroke="#A16207" strokeWidth="1.5" />
            <rect x="131" y="222" width="11" height="10" rx="2" fill="#FFFFFF" stroke="#713F12" strokeWidth="1.2" />
            <rect x="158.5" y="222" width="11" height="10" rx="2" fill="#FFFFFF" stroke="#713F12" strokeWidth="1.2" />
            <rect x="186" y="222" width="11" height="10" rx="2" fill="#FFFFFF" stroke="#713F12" strokeWidth="1.2" />
            <g className="animate-cafe-twinkle">
              <path d="M108 162L110 167L115 169L110 171L108 176L106 171L101 169L106 167Z" fill="#FEF08A" />
              <path d="M222 158L223.8 162.2L228 164L223.8 165.8L222 170L220.2 165.8L216 164L220.2 162.2Z" fill="#FDE047" />
            </g>
            <path d="M196 170 Q192 158 198 148" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" fill="none" className="animate-cafe-steam" />
          </g>
        )}

        {/* Default starter espresso cup on center marble bar */}
        <g>
          <ellipse cx="286" cy="244" rx="15" ry="3.8" fill="#E7E5E4" />
          <path d="M 276 229 L 296 229 L 293 243 L 279 243 Z" fill="#FAF5EA" stroke="#78350F" strokeWidth="1.2" />
          <path d="M 296 232 Q 302 232 302 236 Q 302 240 295 239" stroke="#FAF5EA" strokeWidth="2.6" fill="none" />
          <ellipse cx="286" cy="230" rx="9" ry="2.2" fill="#6F4E37" />
          <path d="M 282 224 Q 279 216 283 208" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" className="animate-cafe-steam" />
          <path d="M 290 223 Q 293 215 289 206" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" fill="none" className="animate-cafe-steam" style={{ animationDelay: '0.8s' }} />
        </g>

        {/* Pastry tray under glass cloche (slot: pastry_tray) */}
        {activePastryTray === 'rogaliki' && (
          <g className={popCls(activePastryTray)}>
            <ellipse cx="364" cy="242" rx="40" ry="6.5" fill="#E7E5E4" stroke="#94A3B8" strokeWidth="1" />
            <path d="M 328 242 A 36 28 0 0 1 400 242" fill="#FFFFFF" fillOpacity="0.32" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.6" />
            <circle cx="364" cy="213" r="4" fill="#FAF5EA" stroke="#94A3B8" strokeWidth="1.2" />
            <path d="M 336 239 Q 350 224 364 239 Q 350 242 336 239 Z" fill="#D97706" />
            <path d="M 360 239 Q 374 223 390 239 Q 375 242 360 239 Z" fill="#B45309" />
            <path d="M 347 231 Q 361 216 376 231 Q 362 234 347 231 Z" fill="#F59E0B" />
          </g>
        )}
        {activePastryTray === 'taca_owoce' && (
          <g className={popCls(activePastryTray)}>
            <ellipse cx="364" cy="242" rx="40" ry="6.5" fill="#FAF5EA" stroke="#94A3B8" strokeWidth="1.2" />
            <path d="M 334 240 C 334 225 394 225 394 240 Z" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
            <ellipse cx="364" cy="233" rx="28" ry="8" fill="#FEF3C7" />
            <circle cx="348" cy="232" r="5.5" fill="#E11D48" />
            <circle cx="362" cy="229" r="5.5" fill="#F43F5E" />
            <circle cx="378" cy="232" r="5" fill="#E11D48" />
            <circle cx="357" cy="235" r="3.6" fill="#312E81" />
            <circle cx="371" cy="234" r="3.6" fill="#312E81" />
            <path d="M 328 242 A 36 28 0 0 1 400 242" fill="#FFFFFF" fillOpacity="0.28" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.6" />
            <circle cx="364" cy="213" r="4" fill="#FDE68A" stroke="#A16207" strokeWidth="1.2" />
          </g>
        )}
        {activePastryTray === 'taca_bomboloni' && (
          <g className={popCls(activePastryTray)}>
            <ellipse cx="364" cy="242" rx="40" ry="6.5" fill="#F5E6D3" stroke="#94A3B8" strokeWidth="1" />
            <ellipse cx="348" cy="234" rx="14" ry="9" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
            <ellipse cx="348" cy="230" rx="11" ry="4" fill="#FEF9C3" />
            <ellipse cx="380" cy="234" rx="14" ry="9" fill="#B45309" stroke="#78350F" strokeWidth="1.2" />
            <ellipse cx="380" cy="230" rx="11" ry="4" fill="#FEF9C3" />
            <ellipse cx="364" cy="223" rx="14" ry="9.5" fill="#EA580C" stroke="#78350F" strokeWidth="1.3" />
            <ellipse cx="364" cy="219" rx="11" ry="4.5" fill="#FFFFFF" />
            <circle cx="364" cy="221" r="2.6" fill="#FEF08A" />
          </g>
        )}

        {/* Chilled display case (slot: display_case) */}
        {activeDisplayCase === 'witryna_ciast' && (
          <g className={popCls(activeDisplayCase)}>
            <rect x="424" y="182" width="90" height="62" rx="6" fill="#E0F2FE" fillOpacity="0.62" stroke="#64748B" strokeWidth="2.2" />
            <rect x="424" y="236" width="90" height="8" rx="2" fill="#6E4423" stroke="#451A03" strokeWidth="1.4" />
            <line x1="426" y1="210" x2="512" y2="210" stroke="#94A3B8" strokeWidth="2.2" />
            <rect x="434" y="195" width="26" height="13" rx="2" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.2" />
            <line x1="434" y1="201.5" x2="460" y2="201.5" stroke="#78350F" strokeWidth="2.4" />
            <circle cx="484" cy="201" r="7.5" fill="#FB7185" stroke="#9F1239" strokeWidth="1.2" />
            <rect x="435" y="220" width="22" height="10" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="1.2" />
            <rect x="466" y="220" width="28" height="10" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="1.2" />
            <path d="M432 188 L448 206" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.68" />
          </g>
        )}
        {activeDisplayCase === 'witryna_gelato' && (
          <g className={popCls(activeDisplayCase)}>
            <rect x="424" y="186" width="90" height="58" rx="6" fill="#E0F2FE" fillOpacity="0.78" stroke="#0F2740" strokeWidth="2.2" />
            <rect x="424" y="228" width="90" height="16" rx="2.5" fill="#0284C7" stroke="#075985" strokeWidth="1.5" />
            <rect x="432" y="210" width="21" height="18" rx="2.5" fill="#FFFFFF" stroke="#0F2740" strokeWidth="1" />
            <circle cx="442.5" cy="209" r="9" fill="#86EFAC" stroke="#166534" strokeWidth="1" />
            <rect x="458.5" y="210" width="21" height="18" rx="2.5" fill="#FFFFFF" stroke="#0F2740" strokeWidth="1" />
            <circle cx="469" cy="209" r="9" fill="#FDA4AF" stroke="#9F1239" strokeWidth="1" />
            <rect x="485" y="210" width="21" height="18" rx="2.5" fill="#FFFFFF" stroke="#0F2740" strokeWidth="1" />
            <circle cx="495.5" cy="209" r="9" fill="#FEF08A" stroke="#A16207" strokeWidth="1" />
            <path d="M432 192 L446 202" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.72" />
          </g>
        )}
        {activeDisplayCase === 'witryna_makaroniki' && (
          <g className={popCls(activeDisplayCase)}>
            <rect x="424" y="180" width="90" height="64" rx="7" fill="#FFFBEB" fillOpacity="0.8" stroke="#A16207" strokeWidth="2.4" />
            <rect x="424" y="234" width="90" height="10" rx="2" fill="url(#goldShineV2)" stroke="#713F12" strokeWidth="1.4" />
            <line x1="426" y1="209" x2="512" y2="209" stroke="#CA8A04" strokeWidth="2" />
            {/* Tiered pink cake */}
            <rect x="434" y="196" width="26" height="12" rx="2" fill="#FECDD3" stroke="#9F1239" strokeWidth="1" />
            <rect x="439" y="188" width="16" height="8" rx="2" fill="#FFFFFF" stroke="#CA8A04" strokeWidth="1" />
            {/* Macarons */}
            <ellipse cx="484" cy="202" rx="9" ry="5" fill="#C4B5FD" stroke="#6D28D9" strokeWidth="1" />
            <ellipse cx="442" cy="222" rx="8.5" ry="4.5" fill="#FDE68A" stroke="#A16207" strokeWidth="1" />
            <ellipse cx="468" cy="222" rx="8.5" ry="4.5" fill="#F9A8D4" stroke="#9D174D" strokeWidth="1" />
            <ellipse cx="494" cy="222" rx="8.5" ry="4.5" fill="#6EE7B7" stroke="#047857" strokeWidth="1" />
          </g>
        )}

        {/* Coffee grinder (slot: grinder) */}
        {activeGrinder === 'zloty_mlynek' && (
          <g className={popCls(activeGrinder)}>
            <rect x="530" y="202" width="44" height="42" rx="6" fill="url(#goldShineV2)" stroke="#713F12" strokeWidth="1.8" />
            <rect x="536" y="210" width="32" height="13" rx="3" fill="#FEF08A" opacity="0.72" />
            <path d="M 534 202 L 570 202 L 564 176 L 540 176 Z" fill="url(#goldShineV2)" stroke="#713F12" strokeWidth="1.8" />
            <ellipse cx="552" cy="176" rx="16" ry="5" fill="#FEF08A" />
            <rect x="548" y="169" width="8" height="6" rx="2" fill="#92400E" />
            <g className="animate-cafe-twinkle">
              <path d="M 526 178 L 528 184 L 534 186 L 528 188 L 526 194 L 524 188 L 518 186 L 524 184 Z" fill="#FEF08A" />
              <path d="M 580 186 L 581.5 190 L 586 191.5 L 581.5 193 L 580 197 L 578.5 193 L 574 191.5 L 578.5 190 Z" fill="#FDE047" />
            </g>
          </g>
        )}
        {activeGrinder === 'mlynek_stalowy' && (
          <g className={popCls(activeGrinder)}>
            <rect x="530" y="202" width="44" height="42" rx="6" fill="url(#steelShine)" stroke="#334155" strokeWidth="1.8" />
            <rect x="537" y="210" width="30" height="12" rx="3" fill="#1E293B" />
            <circle cx="552" cy="216" r="3" fill="#38BDF8" />
            <path d="M 534 202 L 570 202 L 564 176 L 540 176 Z" fill="#E2E8F0" fillOpacity="0.82" stroke="#475569" strokeWidth="1.6" />
            <path d="M 536 196 L 568 196 L 569 202 L 535 202 Z" fill="#6F4E37" />
            <ellipse cx="552" cy="176" rx="15" ry="4" fill="#334155" />
          </g>
        )}
        {activeGrinder === 'mlynek_retro' && (
          <g className={popCls(activeGrinder)}>
            <rect x="530" y="206" width="44" height="38" rx="5" fill="#9A6234" stroke="#451A03" strokeWidth="1.8" />
            <rect x="537" y="219" width="30" height="15" rx="2.5" fill="#6E4423" stroke="#451A03" strokeWidth="1.2" />
            <circle cx="552" cy="226.5" r="3.5" fill="#FBBF24" stroke="#713F12" strokeWidth="1.2" />
            <path d="M 532 206 Q 552 190 572 206 Z" fill="url(#goldShineV2)" stroke="#713F12" strokeWidth="1.6" />
            <path d="M 552 195 V 181 H 578 V 188" stroke="#451A03" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="578" cy="189" r="4" fill="#B45309" stroke="#451A03" strokeWidth="1.4" />
          </g>
        )}

        {/* Three cozy upholstered café bar stools */}
        {[218, 340, 462].map((sx) => (
          <g key={sx}>
            <ellipse cx={sx} cy="364" rx="20" ry="4.5" fill="#3B1F0F" opacity="0.28" />
            <rect x={sx - 20} y="308" width="40" height="12" rx="6" fill="#9A3412" stroke="#451A03" strokeWidth="1.6" />
            <line x1={sx - 13} y1="320" x2={sx - 18} y2="362" stroke="#4E2B12" strokeWidth="4.5" strokeLinecap="round" />
            <line x1={sx + 13} y1="320" x2={sx + 18} y2="362" stroke="#4E2B12" strokeWidth="4.5" strokeLinecap="round" />
            <line x1={sx - 15} y1="344" x2={sx + 15} y2="344" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}

        {/* Warm woven runner rug */}
        <ellipse cx="340" cy="368" rx="198" ry="10" fill="#8C3B22" opacity="0.32" />
      </svg>
    </div>
  );
}
