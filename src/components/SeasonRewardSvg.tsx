import React from 'react';
import type {
  CafeItemId,
  PathSkinId,
  PostcardId,
  SeasonReward,
} from '../utils/seasonPassLogic';

const INK = '#231B12';

interface IconProps {
  className?: string;
}

/** 2.5D illustrated espresso coffee beans reward (scales visually with quantity). */
export const BeansRewardSvg: React.FC<{ amount?: number; className?: string }> = ({
  amount = 25,
  className = 'w-12 h-12',
}) => {
  const isLarge = amount >= 50;
  const isMedium = amount >= 35 && amount < 50;
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <ellipse cx="32" cy="54" rx="22" ry="5" fill={INK} fillOpacity="0.16" />
      {/* Sack or golden jar base */}
      {isLarge ? (
        <>
          <rect x="16" y="18" width="32" height="34" rx="10" fill="#FDE68A" stroke={INK} strokeWidth="2.8" />
          <rect x="20" y="23" width="24" height="24" rx="6" fill="#92400E" />
          <path d="M22 25H42" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <rect x="19" y="11" width="26" height="9" rx="3.5" fill="#F59E0B" stroke={INK} strokeWidth="2.6" />
          <rect x="24" y="13" width="16" height="3" rx="1.5" fill="#FEF3C7" opacity="0.7" />
          {/* Overflowing gold beans */}
          <ellipse cx="26" cy="34" rx="5" ry="7" transform="rotate(-18 26 34)" fill="#78350F" stroke="#FBBF24" strokeWidth="1.2" />
          <ellipse cx="38" cy="35" rx="5" ry="7" transform="rotate(15 38 35)" fill="#78350F" stroke="#FBBF24" strokeWidth="1.2" />
          <ellipse cx="32" cy="40" rx="5" ry="6.5" transform="rotate(8 32 40)" fill="#B45309" stroke="#FEF08A" strokeWidth="1.2" />
          {/* Sparkle */}
          <path d="M51 12L52.8 16.2L57 18L52.8 19.8L51 24L49.2 19.8L45 18L49.2 16.2L51 12Z" fill="#FBBF24" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        </>
      ) : (
        <>
          {/* Burlap coffee pouch */}
          <path
            d="M18 24C14 34 14 48 20 52H44C50 48 50 34 46 24H18Z"
            fill={isMedium ? '#D97706' : '#C89B6E'}
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M18 24L14 14H50L46 24Z" fill={isMedium ? '#F59E0B' : '#DEC09D'} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M16 24H48" stroke="#9A3412" strokeWidth="3.2" strokeLinecap="round" />
          {/* Emblem circle */}
          <circle cx="32" cy="38" r="10.5" fill="#FAF5EA" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="32" cy="38" rx="4.5" ry="6.5" transform="rotate(-22 32 38)" fill="#6F4E37" stroke={INK} strokeWidth="1.8" />
          <path d="M30.5 32.8Q33.5 38 33.2 43.2" stroke="#FAF5EA" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {/* Foreground loose espresso beans */}
      <g transform="translate(15 47) rotate(-25)">
        <ellipse cx="0" cy="0" rx="6.5" ry="4.5" fill="#78350F" stroke={INK} strokeWidth="2" />
        <path d="M-3.5 0Q0 -1.5 3.5 0" stroke="#FCD34D" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      </g>
      <g transform="translate(49 48) rotate(22)">
        <ellipse cx="0" cy="0" rx="6.5" ry="4.5" fill="#92400E" stroke={INK} strokeWidth="2" />
        <path d="M-3.5 0Q0 1.4 3.5 0" stroke="#FEF08A" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      </g>
    </svg>
  );
};

/** Glowing emerald XP lightning crystal. */
export const XpRewardSvg: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <ellipse cx="32" cy="54" rx="18" ry="4.5" fill={INK} fillOpacity="0.16" />
    {/* Outer star halo */}
    <path
      d="M32 7L39 20L53 22L43 32L45 46L32 40L19 46L21 32L11 22L25 20L32 7Z"
      fill="#4ADE80"
      fillOpacity="0.28"
    />
    {/* Bold emerald bolt */}
    <path
      d="M36 6L14 34H30L26 56L50 26H34L36 6Z"
      fill="#22C55E"
      stroke={INK}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M33 14L20 31H32L29.5 46L44 29H32L33 14Z" fill="#86EFAC" fillOpacity="0.65" />
    <path d="M29 18L22 27" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M51 11L52.6 14.4L56 16L52.6 17.6L51 21L49.4 17.6L46 16L49.4 14.4L51 11Z" fill="#FDE047" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
  </svg>
);

/** Frosted ceramic & sapphire streak shield. */
export const ShieldRewardSvg: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <ellipse cx="32" cy="55" rx="18" ry="4.5" fill={INK} fillOpacity="0.16" />
    <path
      d="M32 7L53 15V31C53 43.5 43.8 51.4 32 55C20.2 51.4 11 43.5 11 31V15L32 7Z"
      fill="#0284C7"
      stroke={INK}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M32 12.5L47.5 18.5V30.5C47.5 40 40.5 46.4 32 49.5C23.5 46.4 16.5 40 16.5 30.5V18.5L32 12.5Z"
      fill="#38BDF8"
      stroke="#E0F2FE"
      strokeWidth="2"
    />
    {/* Gloss diagonal */}
    <path d="M20 20L32 15L22 39" fill="#FFFFFF" fillOpacity="0.28" />
    {/* Flame emblem inside shield */}
    <path
      d="M32 21C35.5 26 40 28.5 40 34C40 38.4 36.4 42 32 42C27.6 42 24 38.4 24 34C24 30.5 26.2 28 28 26.2C27.9 28.8 29.4 29.6 30.5 29.8C29.8 26.4 30.7 23.4 32 21Z"
      fill="#FDE047"
      stroke={INK}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M32 31C34 33 35.5 34.4 35.5 36.4C35.5 38.3 33.9 39.8 32 39.8C30.1 39.8 28.5 38.3 28.5 36.4C28.5 34.4 30 33 32 31Z" fill="#F97316" />
  </svg>
);

/** Plump ruby heart refill trio. */
export const HeartsRewardSvg: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <ellipse cx="32" cy="54" rx="20" ry="4.5" fill={INK} fillOpacity="0.16" />
    {/* Side hearts */}
    <path d="M18 24C14 19 7 22 9 29C11 34 18 39 18 39C18 39 25 34 27 29C29 22 22 19 18 24Z" fill="#FB7185" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M46 24C42 19 35 22 37 29C39 34 46 39 46 39C46 39 53 34 55 29C57 22 50 19 46 24Z" fill="#FB7185" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    {/* Center big ruby heart */}
    <path
      d="M32 20C27 11 13 15 16 28C19 39 32 49 32 49C32 49 45 39 48 28C51 15 37 11 32 20Z"
      fill="#E11D48"
      stroke={INK}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M21 22C21.5 18.5 25.5 17 27.5 19" stroke="#FECDD3" strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="24" cy="27" r="2" fill="#FFFFFF" fillOpacity="0.85" />
  </svg>
);

/** Miniature 3D lesson button preview for Path Skins. */
export const PathSkinRewardSvg: React.FC<{ skinId: PathSkinId; className?: string }> = ({
  skinId,
  className = 'w-12 h-12',
}) => {
  const palette: Record<PathSkinId, { top: string; face: string; rim: string; star: string }> = {
    classic: { top: '#4ADE80', face: '#15803D', rim: '#14532D', star: '#FEF08A' },
    amber: { top: '#FBBF24', face: '#D97706', rim: '#78350F', star: '#FFFBEB' },
    crystal: { top: '#7DD3FC', face: '#0EA5E9', rim: '#0369A1', star: '#FFFFFF' },
    gold: { top: '#FEF08A', face: '#EAB308', rim: '#854D0E', star: '#FFFFFF' },
  };
  const c = palette[skinId] ?? palette.classic;
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <ellipse cx="32" cy="54" rx="22" ry="6" fill={INK} fillOpacity="0.18" />
      <ellipse cx="32" cy="39" rx="24" ry="15" fill={c.rim} stroke={INK} strokeWidth="2.8" />
      <ellipse cx="32" cy="30" rx="24" ry="15" fill={c.face} stroke={INK} strokeWidth="2.8" />
      <ellipse cx="32" cy="28" rx="19" ry="10.5" fill={c.top} fillOpacity="0.55" />
      <path d="M20 22C24 19 30 18 36 19" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.8" />
      <path
        d="M32 19L35.2 25.5L42.3 26.5L37.1 31.5L38.3 38.6L32 35.2L25.7 38.6L26.9 31.5L21.7 26.5L28.8 25.5L32 19Z"
        fill={c.star}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/** Ornate wax-sealed laurel title crest. */
export const TitleRewardSvg: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    <ellipse cx="32" cy="55" rx="18" ry="4" fill={INK} fillOpacity="0.15" />
    {/* Ribbon tails */}
    <path d="M23 36L16 54L25 49L29 55L31 38" fill="#7C3AED" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M41 36L48 54L39 49L35 55L33 38" fill="#9333EA" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    {/* Scalloped gold medal */}
    <circle cx="32" cy="26" r="18" fill="#FBBF24" stroke={INK} strokeWidth="2.8" />
    <circle cx="32" cy="26" r="13" fill="#C084FC" stroke="#FEF08A" strokeWidth="2" />
    {/* Crown emblem */}
    <path d="M23 30L24.5 21L29 25L32 19L35 25L39.5 21L41 30H23Z" fill="#FEF08A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

/** Miniature illustrated Italian postcard unique per city. */
export const PostcardRewardSvg: React.FC<{ postcardId: PostcardId; className?: string }> = ({
  postcardId,
  className = 'w-12 h-12',
}) => {
  const sky =
    postcardId === 'wenecja'
      ? '#38BDF8'
      : postcardId === 'neapol'
        ? '#FB923C'
        : postcardId === 'florencja'
          ? '#F59E0B'
          : postcardId === 'sycylia'
            ? '#0EA5E9'
            : '#60A5FA';

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <ellipse cx="32" cy="54" rx="22" ry="4" fill={INK} fillOpacity="0.16" />
      <g transform="rotate(-6 32 32)">
        <rect x="7" y="13" width="50" height="36" rx="5" fill="#FAF5EA" stroke={INK} strokeWidth="2.6" />
        <rect x="11" y="17" width="42" height="28" rx="2.5" fill={sky} />
        {/* Sun */}
        <circle cx="43" cy="25" r="5.5" fill="#FEF08A" />
        {/* City landmark silhouette */}
        {postcardId === 'rzym' && (
          <>
            <path d="M11 45V32H22V28H42V45H11Z" fill="#FDE68A" stroke={INK} strokeWidth="1.5" />
            <rect x="15" y="36" width="4" height="6" rx="2" fill="#9A3412" />
            <rect x="23" y="34" width="4" height="8" rx="2" fill="#9A3412" />
            <rect x="31" y="34" width="4" height="8" rx="2" fill="#9A3412" />
          </>
        )}
        {postcardId === 'wenecja' && (
          <>
            <rect x="11" y="37" width="42" height="8" fill="#0369A1" />
            <path d="M17 39Q32 43 47 36L45 40Q32 45 18 41Z" fill="#1E1810" />
            <rect x="44" y="21" width="5" height="16" fill="#E7C29B" />
          </>
        )}
        {postcardId === 'neapol' && (
          <>
            <path d="M11 45L26 26L33 26L46 45H11Z" fill="#57534E" />
            <rect x="11" y="40" width="42" height="5" fill="#0284C7" />
          </>
        )}
        {postcardId === 'florencja' && (
          <>
            <path d="M18 45V34Q32 20 46 34V45H18Z" fill="#EA580C" stroke={INK} strokeWidth="1.5" />
            <rect x="29.5" y="21" width="5" height="6" fill="#FAF5EA" />
          </>
        )}
        {postcardId === 'sycylia' && (
          <>
            <rect x="11" y="37" width="42" height="8" fill="#0284C7" />
            <circle cx="24" cy="34" r="6" fill="#FACC15" stroke={INK} strokeWidth="1.5" />
            <ellipse cx="29" cy="28" rx="5" ry="2.5" transform="rotate(-30 29 28)" fill="#16A34A" />
          </>
        )}
        {/* Postage stamp */}
        <rect x="42" y="19" width="8" height="9" rx="1" fill="#FAF5EA" stroke="#DC2626" strokeWidth="1" strokeDasharray="1.5 1" />
      </g>
    </svg>
  );
};

/** Hand-crafted 2.5D icon for every individual café item (including all 5 espresso machines!). */
export const CafeItemIconSvg: React.FC<{ itemId: CafeItemId; className?: string }> = ({
  itemId,
  className = 'w-12 h-12',
}) => {
  switch (itemId) {
    case 'ekspres':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="22" ry="4.5" fill={INK} fillOpacity="0.16" />
          {/* Steel body */}
          <rect x="12" y="18" width="40" height="33" rx="6" fill="#64748B" stroke={INK} strokeWidth="2.8" />
          <rect x="16" y="22" width="32" height="14" rx="3" fill="#E2E8F0" stroke={INK} strokeWidth="1.8" />
          {/* Gauges */}
          <circle cx="24" cy="29" r="3.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          <circle cx="33" cy="29" r="3.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          <circle cx="42" cy="29" r="2.8" fill="#EF4444" stroke={INK} strokeWidth="1.2" />
          {/* Portafilter & drip tray */}
          <rect x="20" y="38" width="14" height="5" rx="2" fill="#1E293B" />
          <path d="M34 40.5H43" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="14" y="47" width="36" height="5" rx="2" fill="#334155" />
          {/* White cup + steam */}
          <rect x="23" y="43" width="8" height="5" rx="1.5" fill="#FAF5EA" stroke={INK} strokeWidth="1.4" />
          <path d="M18 14Q16 9 20 6M26 13Q28 8 24 5" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'ekspres_bialy':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="22" ry="4.5" fill={INK} fillOpacity="0.16" />
          <rect x="12" y="18" width="40" height="33" rx="7" fill="#F8FAFC" stroke="#0F2740" strokeWidth="2.8" />
          <rect x="16" y="22" width="32" height="13" rx="4" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.8" />
          <rect x="19" y="25" width="26" height="3" rx="1.5" fill="#38BDF8" />
          <circle cx="24" cy="31" r="2.4" fill="#0284C7" />
          <circle cx="40" cy="31" r="2.4" fill="#0284C7" />
          <rect x="22" y="38" width="12" height="5" rx="2" fill="#334155" />
          <path d="M34 40.5H42" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="14" y="47" width="36" height="5" rx="2" fill="#CBD5E1" />
          <rect x="24" y="43" width="8" height="5" rx="1.5" fill="#FFFFFF" stroke="#0F2740" strokeWidth="1.4" />
          <path d="M46 10L47.5 13L50.5 14.5L47.5 16L46 19L44.5 16L41.5 14.5L44.5 13L46 10Z" fill="#38BDF8" />
        </svg>
      );

    case 'ekspres_retro':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="22" ry="4.5" fill={INK} fillOpacity="0.16" />
          {/* Curved retro red dome */}
          <path d="M13 30C13 17 21 12 32 12C43 12 51 17 51 30V51H13V30Z" fill="#DC2626" stroke={INK} strokeWidth="2.8" />
          {/* Brass finial */}
          <circle cx="32" cy="10" r="4" fill="#FBBF24" stroke={INK} strokeWidth="2" />
          {/* Cream chrome band */}
          <rect x="15" y="25" width="34" height="10" rx="3" fill="#FEF3C7" stroke={INK} strokeWidth="1.8" />
          <circle cx="25" cy="30" r="3.2" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          <circle cx="39" cy="30" r="3.2" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          {/* Lever arm */}
          <path d="M44 20L55 11" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="56" cy="10" r="3.2" fill="#78350F" stroke={INK} strokeWidth="1.8" />
          {/* Gloss highlight */}
          <path d="M18 22C19 18 23 16 27 16" stroke="#FCA5A5" strokeWidth="2.8" strokeLinecap="round" />
          {/* Cup & drip */}
          <rect x="15" y="46" width="34" height="6" rx="2" fill="#44403C" />
          <rect x="26" y="40" width="10" height="7" rx="2" fill="#FAF5EA" stroke={INK} strokeWidth="1.5" />
        </svg>
      );

    case 'ekspres_miedz':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="23" ry="4.5" fill={INK} fillOpacity="0.16" />
          {/* Hammered copper body */}
          <rect x="10" y="17" width="44" height="34" rx="6" fill="#C2410C" stroke={INK} strokeWidth="2.8" />
          <rect x="14" y="20" width="36" height="14" rx="3" fill="#FB923C" stroke={INK} strokeWidth="1.8" />
          <path d="M16 22H48" stroke="#FED7AA" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          {/* Dual boilers/gauges */}
          <circle cx="22" cy="27" r="4" fill="#FEF3C7" stroke={INK} strokeWidth="1.5" />
          <circle cx="42" cy="27" r="4" fill="#FEF3C7" stroke={INK} strokeWidth="1.5" />
          {/* Walnut wood side accents & handles */}
          <rect x="9" y="26" width="4" height="18" rx="1.5" fill="#78350F" stroke={INK} strokeWidth="1.4" />
          <rect x="51" y="26" width="4" height="18" rx="1.5" fill="#78350F" stroke={INK} strokeWidth="1.4" />
          <rect x="19" y="37" width="11" height="5" rx="2" fill="#451A03" />
          <path d="M30 39.5H39" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="13" y="46" width="38" height="5" rx="2" fill="#431407" />
          <rect x="21" y="41" width="8" height="6" rx="1.5" fill="#FAF5EA" stroke={INK} strokeWidth="1.4" />
          <rect x="35" y="41" width="8" height="6" rx="1.5" fill="#FAF5EA" stroke={INK} strokeWidth="1.4" />
        </svg>
      );

    case 'ekspres_zloty':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="24" ry="4.8" fill={INK} fillOpacity="0.18" />
          {/* Marble & Royal Gold triple-group throne */}
          <rect x="9" y="16" width="46" height="36" rx="7" fill="#EAB308" stroke={INK} strokeWidth="2.8" />
          <rect x="13" y="20" width="38" height="13" rx="3" fill="#FEF9C3" stroke="#A16207" strokeWidth="1.8" />
          {/* Crown crest on top */}
          <path d="M23 16L25 8L29.5 12L32 6L34.5 12L39 8L41 16H23Z" fill="#FDE047" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          {/* 3 golden gauges */}
          <circle cx="21" cy="26.5" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          <circle cx="32" cy="26.5" r="3.8" fill="#FEF08A" stroke={INK} strokeWidth="1.4" />
          <circle cx="43" cy="26.5" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          {/* Marble base panel */}
          <rect x="13" y="44" width="38" height="7" rx="2" fill="#FAF5EA" stroke="#A16207" strokeWidth="1.4" />
          <path d="M18 45L26 50M34 45L41 50" stroke="#CBD5E1" strokeWidth="1.2" />
          {/* Tiny espresso cups */}
          <rect x="18" y="39" width="7" height="6" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.3" />
          <rect x="28.5" y="39" width="7" height="6" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.3" />
          <rect x="39" y="39" width="7" height="6" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.3" />
          {/* Sparkle */}
          <path d="M53 7L54.8 11.2L59 13L54.8 14.8L53 19L51.2 14.8L47 13L51.2 11.2L53 7Z" fill="#FEF08A" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );

    case 'rogaliki':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="24" ry="5" fill={INK} fillOpacity="0.16" />
          <ellipse cx="32" cy="46" rx="24" ry="6" fill="#E7E5E4" stroke={INK} strokeWidth="2.4" />
          <path d="M12 45C12 24 52 24 52 45" fill="#E0F2FE" fillOpacity="0.4" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="32" cy="24" r="3.5" fill="#FAF5EA" stroke={INK} strokeWidth="2" />
          <path d="M16 44Q25 32 34 44Q25 47 16 44Z" fill="#D97706" stroke={INK} strokeWidth="1.8" />
          <path d="M30 44Q40 31 48 44Q39 47 30 44Z" fill="#B45309" stroke={INK} strokeWidth="1.8" />
          <path d="M23 39Q32 27 41 39Q32 42 23 39Z" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    case 'taca_owoce':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="24" ry="5" fill={INK} fillOpacity="0.16" />
          <ellipse cx="32" cy="46" rx="24" ry="6" fill="#FAF5EA" stroke={INK} strokeWidth="2.4" />
          <path d="M14 43C14 34 50 34 50 43Z" fill="#D97706" stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="39" rx="17" ry="6" fill="#FEF3C7" stroke={INK} strokeWidth="1.8" />
          <circle cx="24" cy="38" r="4.5" fill="#E11D48" stroke={INK} strokeWidth="1.4" />
          <circle cx="33" cy="36" r="4.5" fill="#F43F5E" stroke={INK} strokeWidth="1.4" />
          <circle cx="40" cy="39" r="4" fill="#E11D48" stroke={INK} strokeWidth="1.4" />
          <circle cx="29" cy="41" r="3" fill="#312E81" stroke={INK} strokeWidth="1.2" />
          <ellipse cx="32" cy="30" rx="5" ry="2.2" transform="rotate(-15 32 30)" fill="#16A34A" />
          <path d="M12 45C12 22 52 22 52 45" fill="#E0F2FE" fillOpacity="0.32" stroke="#94A3B8" strokeWidth="1.8" />
          <circle cx="32" cy="23" r="3" fill="#FDE68A" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    case 'taca_bomboloni':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="24" ry="5" fill={INK} fillOpacity="0.16" />
          <ellipse cx="32" cy="46" rx="24" ry="6" fill="#F5E6D3" stroke={INK} strokeWidth="2.4" />
          <ellipse cx="23" cy="40" rx="10" ry="7.5" fill="#D97706" stroke={INK} strokeWidth="2" />
          <ellipse cx="23" cy="37" rx="8.5" ry="3.5" fill="#FEF9C3" />
          <ellipse cx="41" cy="40" rx="10" ry="7.5" fill="#B45309" stroke={INK} strokeWidth="2" />
          <ellipse cx="41" cy="37" rx="8.5" ry="3.5" fill="#FEF9C3" />
          <ellipse cx="32" cy="31" rx="10.5" ry="8" fill="#EA580C" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="32" cy="27" rx="8.5" ry="3.8" fill="#FFFFFF" />
          <circle cx="32" cy="29" r="2.2" fill="#FEF08A" />
        </svg>
      );

    case 'witryna_ciast':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="23" ry="4.5" fill={INK} fillOpacity="0.16" />
          <rect x="10" y="16" width="44" height="36" rx="5" fill="#E0F2FE" fillOpacity="0.72" stroke={INK} strokeWidth="2.8" />
          <rect x="10" y="42" width="44" height="10" rx="2" fill="#92400E" stroke={INK} strokeWidth="2.2" />
          <line x1="12" y1="30" x2="52" y2="30" stroke="#94A3B8" strokeWidth="2.2" />
          <rect x="16" y="21" width="14" height="8" rx="1.5" fill="#FEF3C7" stroke={INK} strokeWidth="1.5" />
          <line x1="16" y1="25" x2="30" y2="25" stroke="#78350F" strokeWidth="2" />
          <circle cx="41" cy="25" r="4.5" fill="#FB7185" stroke={INK} strokeWidth="1.5" />
          <rect x="17" y="34" width="11" height="5" rx="2.5" fill="#D97706" stroke={INK} strokeWidth="1.5" />
          <rect x="33" y="34" width="14" height="5" rx="2.5" fill="#B45309" stroke={INK} strokeWidth="1.5" />
          <path d="M16 19L23 26" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
        </svg>
      );

    case 'witryna_gelato':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="23" ry="4.5" fill={INK} fillOpacity="0.16" />
          <rect x="9" y="18" width="46" height="34" rx="5" fill="#E0F2FE" fillOpacity="0.82" stroke="#0F2740" strokeWidth="2.6" />
          <rect x="9" y="39" width="46" height="13" rx="2" fill="#0284C7" stroke="#0F2740" strokeWidth="2" />
          {/* Pastel gelato tubs */}
          <rect x="13" y="28" width="11" height="11" rx="2" fill="#FFFFFF" stroke="#0F2740" strokeWidth="1.3" />
          <circle cx="18.5" cy="27" r="5" fill="#86EFAC" stroke={INK} strokeWidth="1.3" />
          <rect x="26.5" y="28" width="11" height="11" rx="2" fill="#FFFFFF" stroke="#0F2740" strokeWidth="1.3" />
          <circle cx="32" cy="27" r="5" fill="#FDA4AF" stroke={INK} strokeWidth="1.3" />
          <rect x="40" y="28" width="11" height="11" rx="2" fill="#FFFFFF" stroke="#0F2740" strokeWidth="1.3" />
          <circle cx="45.5" cy="27" r="5" fill="#FEF08A" stroke={INK} strokeWidth="1.3" />
          <path d="M14 21L21 25" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'witryna_makaroniki':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="23" ry="4.5" fill={INK} fillOpacity="0.18" />
          <rect x="9" y="15" width="46" height="37" rx="6" fill="#FFFBEB" fillOpacity="0.85" stroke="#A16207" strokeWidth="2.8" />
          <rect x="9" y="42" width="46" height="10" rx="2" fill="#EAB308" stroke={INK} strokeWidth="2.2" />
          <line x1="11" y1="30" x2="53" y2="30" stroke="#CA8A04" strokeWidth="2" />
          {/* Two-tier mini cake */}
          <rect x="16" y="22" width="14" height="7" rx="2" fill="#FECDD3" stroke={INK} strokeWidth="1.4" />
          <rect x="19" y="17" width="8" height="5" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.3" />
          {/* Pastel macarons */}
          <ellipse cx="42" cy="25" rx="6" ry="3.5" fill="#C4B5FD" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="21" cy="36" rx="5.5" ry="3.2" fill="#FDE68A" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="33" cy="36" rx="5.5" ry="3.2" fill="#F9A8D4" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="45" cy="36" rx="5.5" ry="3.2" fill="#6EE7B7" stroke={INK} strokeWidth="1.4" />
        </svg>
      );

    case 'regal_syropy':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="22" ry="4" fill={INK} fillOpacity="0.14" />
          <rect x="8" y="44" width="48" height="6" rx="2.5" fill="#9A6234" stroke={INK} strokeWidth="2.4" />
          {/* Four colorful syrup bottles */}
          <rect x="13" y="22" width="8" height="22" rx="2.5" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
          <rect x="15" y="15" width="4" height="7" fill="#FAF5EA" stroke={INK} strokeWidth="1.4" />
          <rect x="24" y="20" width="8" height="24" rx="2.5" fill="#78350F" stroke={INK} strokeWidth="1.8" />
          <rect x="26" y="13" width="4" height="7" fill="#FEF08A" stroke={INK} strokeWidth="1.4" />
          <rect x="35" y="24" width="8" height="20" rx="2.5" fill="#10B981" stroke={INK} strokeWidth="1.8" />
          <rect x="37" y="17" width="4" height="7" fill="#FAF5EA" stroke={INK} strokeWidth="1.4" />
          <rect x="46" y="21" width="8" height="23" rx="2.5" fill="#E11D48" stroke={INK} strokeWidth="1.8" />
          <rect x="48" y="14" width="4" height="7" fill="#FEF08A" stroke={INK} strokeWidth="1.4" />
        </svg>
      );

    case 'regal_filizanek':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="22" ry="4" fill={INK} fillOpacity="0.14" />
          <rect x="9" y="26" width="46" height="6" rx="2.5" fill="#9A6234" stroke={INK} strokeWidth="2.4" />
          <rect x="9" y="45" width="46" height="6" rx="2.5" fill="#9A6234" stroke={INK} strokeWidth="2.4" />
          <rect x="15" y="15" width="11" height="11" rx="2.5" fill="#BAE6FD" stroke={INK} strokeWidth="2" />
          <rect x="29" y="15" width="11" height="11" rx="2.5" fill="#FDE68A" stroke={INK} strokeWidth="2" />
          <rect x="43" y="17" width="8" height="9" rx="2" fill="#FECDD3" stroke={INK} strokeWidth="1.8" />
          <path d="M18 45L20 35H28L30 45H18Z" fill="#CBD5E1" stroke={INK} strokeWidth="2" />
          <path d="M20 35L18 29H30L28 35H20Z" fill="#E2E8F0" stroke={INK} strokeWidth="2" />
          <rect x="37" y="32" width="12" height="13" rx="3" fill="#78350F" stroke={INK} strokeWidth="2" />
          <rect x="38" y="30" width="10" height="4" rx="1.5" fill="#F59E0B" stroke={INK} strokeWidth="1.5" />
        </svg>
      );

    case 'regal_kawa':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="22" ry="4" fill={INK} fillOpacity="0.14" />
          <rect x="8" y="44" width="48" height="6" rx="2.5" fill="#5C3415" stroke={INK} strokeWidth="2.4" />
          {/* Coffee canisters */}
          <rect x="13" y="24" width="12" height="20" rx="3" fill="#0F766E" stroke={INK} strokeWidth="2" />
          <rect x="13" y="21" width="12" height="5" rx="1.5" fill="#F59E0B" stroke={INK} strokeWidth="1.6" />
          <rect x="27" y="27" width="11" height="17" rx="3" fill="#92400E" stroke={INK} strokeWidth="2" />
          <rect x="27" y="24" width="11" height="5" rx="1.5" fill="#FDE68A" stroke={INK} strokeWidth="1.6" />
          {/* Chemex glass carafe */}
          <path d="M41 44L45 31L41 21H53L49 31L53 44H41Z" fill="#E0F2FE" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <rect x="42" y="29" width="10" height="5" rx="1" fill="#D97706" stroke={INK} strokeWidth="1.4" />
        </svg>
      );

    case 'mlynek_stalowy':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="18" ry="4.5" fill={INK} fillOpacity="0.16" />
          <path d="M20 26L15 11H49L44 26H20Z" fill="#E2E8F0" fillOpacity="0.85" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M20 22H44L42 26H22Z" fill="#6F4E37" />
          <rect x="22" y="26" width="20" height="25" rx="5" fill="#94A3B8" stroke={INK} strokeWidth="2.6" />
          <rect x="25" y="31" width="14" height="8" rx="2" fill="#1E293B" />
          <circle cx="32" cy="35" r="2.2" fill="#38BDF8" />
          <rect x="25" y="7" width="14" height="5" rx="2" fill="#334155" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    case 'mlynek_retro':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="18" ry="4.5" fill={INK} fillOpacity="0.16" />
          {/* Wooden cube base */}
          <rect x="19" y="28" width="26" height="23" rx="4" fill="#9A6234" stroke={INK} strokeWidth="2.6" />
          <rect x="23" y="35" width="18" height="10" rx="2" fill="#6E4423" stroke={INK} strokeWidth="1.6" />
          <circle cx="32" cy="40" r="2.5" fill="#FBBF24" stroke={INK} strokeWidth="1.2" />
          {/* Brass funnel */}
          <path d="M21 28Q32 18 43 28Z" fill="#F59E0B" stroke={INK} strokeWidth="2.2" />
          {/* Hand crank */}
          <path d="M32 21V13H47V18" stroke="#451A03" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="47" cy="19" r="3" fill="#B45309" stroke={INK} strokeWidth="1.5" />
        </svg>
      );

    case 'zloty_mlynek':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="18" ry="4.5" fill={INK} fillOpacity="0.18" />
          <path d="M20 26L15 11H49L44 26H20Z" fill="#FEF08A" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="22" y="26" width="20" height="25" rx="5" fill="#EAB308" stroke={INK} strokeWidth="2.8" />
          <rect x="25" y="31" width="14" height="9" rx="2" fill="#FEF9C3" stroke="#A16207" strokeWidth="1.4" />
          <rect x="26" y="7" width="12" height="5" rx="2" fill="#92400E" stroke={INK} strokeWidth="2" />
          <path d="M51 12L52.6 15.6L56 17L52.6 18.4L51 22L49.4 18.4L46 17L49.4 15.6L51 12Z" fill="#FEF08A" stroke={INK} strokeWidth="1.2" />
        </svg>
      );

    case 'roslina':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="16" ry="4" fill={INK} fillOpacity="0.16" />
          <path d="M22 36H42L38 53H26L22 36Z" fill="#C2410C" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="19" y="32" width="26" height="6" rx="2.5" fill="#EA580C" stroke={INK} strokeWidth="2.4" />
          <path d="M32 32V18" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="22" cy="20" rx="10" ry="6" transform="rotate(-22 22 20)" fill="#4D7C0F" stroke={INK} strokeWidth="2" />
          <ellipse cx="42" cy="20" rx="10" ry="6" transform="rotate(22 42 20)" fill="#65A30D" stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="14" rx="10" ry="7" fill="#3F6212" stroke={INK} strokeWidth="2" />
        </svg>
      );

    case 'monstera':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="16" ry="4" fill={INK} fillOpacity="0.16" />
          <rect x="20" y="36" width="24" height="17" rx="4" fill="#FAF5EA" stroke={INK} strokeWidth="2.5" />
          <line x1="25" y1="37" x2="25" y2="52" stroke="#D6D3D1" strokeWidth="1.6" />
          <line x1="32" y1="37" x2="32" y2="52" stroke="#D6D3D1" strokeWidth="1.6" />
          <line x1="39" y1="37" x2="39" y2="52" stroke="#D6D3D1" strokeWidth="1.6" />
          <path d="M32 36V19M32 31L20 22M32 29L44 21" stroke="#166534" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="21" cy="21" rx="9" ry="7" transform="rotate(-28 21 21)" fill="#16A34A" stroke={INK} strokeWidth="2" />
          <ellipse cx="43" cy="21" rx="9" ry="7" transform="rotate(28 43 21)" fill="#15803D" stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="15" rx="9.5" ry="7" fill="#22C55E" stroke={INK} strokeWidth="2" />
        </svg>
      );

    case 'choinka_mala':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="16" ry="4" fill={INK} fillOpacity="0.16" />
          <path d="M23 41H41L38 53H26L23 41Z" fill="#991B1B" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="15,41 32,23 49,41" fill="#166534" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="18,31 32,14 46,31" fill="#15803D" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="22,22 32,9 42,22" fill="#22C55E" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="26" cy="35" r="2.5" fill="#FDE047" />
          <circle cx="38" cy="32" r="2.5" fill="#FB7185" />
          <circle cx="31" cy="24" r="2.2" fill="#38BDF8" />
          <circle cx="32" cy="8" r="3" fill="#FEF08A" stroke={INK} strokeWidth="1.5" />
        </svg>
      );

    case 'cytryna':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="16" ry="4" fill={INK} fillOpacity="0.16" />
          <path d="M22 37H42L38 53H26L22 37Z" fill="#0284C7" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="19" y="33" width="26" height="6" rx="2.5" fill="#38BDF8" stroke={INK} strokeWidth="2.4" />
          <path d="M32 33V19" stroke="#78350F" strokeWidth="4" />
          <circle cx="32" cy="20" r="14" fill="#16A34A" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="26" cy="20" rx="4.5" ry="3.5" fill="#FDE047" stroke={INK} strokeWidth="1.5" />
          <ellipse cx="38" cy="16" rx="4.5" ry="3.5" fill="#FACC15" stroke={INK} strokeWidth="1.5" />
          <ellipse cx="35" cy="26" rx="4.2" ry="3.2" fill="#FDE047" stroke={INK} strokeWidth="1.5" />
        </svg>
      );

    case 'lawenda':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="16" ry="4" fill={INK} fillOpacity="0.16" />
          <path d="M22 37H42L38 53H26L22 37Z" fill="#F5F5F4" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="19" y="33" width="26" height="6" rx="2.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
          <path d="M26 34L22 18M32 34V13M38 34L42 18M29 34L26 22M35 34L38 22" stroke="#15803D" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="22" cy="18" rx="3.5" ry="7" fill="#A855F7" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="32" cy="14" rx="4" ry="8" fill="#9333EA" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="42" cy="18" rx="3.5" ry="7" fill="#A855F7" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="27" cy="24" rx="3" ry="5.5" fill="#C084FC" />
          <ellipse cx="37" cy="24" rx="3" ry="5.5" fill="#C084FC" />
        </svg>
      );

    case 'choinka_srebrna':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="55" rx="16" ry="4" fill={INK} fillOpacity="0.16" />
          <path d="M23 41H41L38 53H26L23 41Z" fill="#0284C7" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="15,41 32,23 49,41" fill="#0E7490" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="18,31 32,14 46,31" fill="#0891B2" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="22,22 32,9 42,22" fill="#67E8F9" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M25 18L32 10L39 18L32 15Z" fill="#FFFFFF" opacity="0.9" />
          <circle cx="26" cy="35" r="2.2" fill="#FFFFFF" />
          <circle cx="38" cy="32" r="2.2" fill="#E0F2FE" />
          <circle cx="32" cy="8" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.4" />
        </svg>
      );

    case 'menu_drewno':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="20" ry="4" fill={INK} fillOpacity="0.16" />
          <rect x="12" y="10" width="40" height="40" rx="5" fill="#B47B48" stroke={INK} strokeWidth="2.8" />
          <rect x="17" y="15" width="30" height="30" rx="2.5" fill="#FAF5EA" stroke="#78350F" strokeWidth="1.4" />
          <circle cx="20" cy="18" r="1.6" fill="#EAB308" />
          <circle cx="44" cy="18" r="1.6" fill="#EAB308" />
          <path d="M24 23H40" stroke="#92400E" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M21 30H43M21 36H39M21 41H34" stroke="#78350F" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'menu_tablica':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="20" ry="4" fill={INK} fillOpacity="0.16" />
          <rect x="12" y="10" width="40" height="40" rx="5" fill="#78350F" stroke={INK} strokeWidth="2.8" />
          <rect x="17" y="15" width="30" height="30" rx="2.5" fill="#292524" />
          <path d="M24 22H40" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M21 29H43M21 35H38M21 40H32" stroke="#F5F5F4" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'menu_neon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="20" ry="4" fill={INK} fillOpacity="0.18" />
          <rect x="9" y="14" width="46" height="34" rx="7" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.8" />
          <rect x="13" y="18" width="38" height="26" rx="4" fill="none" stroke="#FDE047" strokeWidth="1.8" strokeOpacity="0.8" />
          <text x="32" y="34" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="900" fontFamily="Outfit, sans-serif">
            CAFFÈ
          </text>
          <path d="M20 39H44" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'lampki':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M6 18Q32 42 58 18" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          {[14, 26, 38, 50].map((cx, idx) => {
            const cy = idx === 1 || idx === 2 ? 32 : 26;
            return (
              <g key={cx}>
                <circle cx={cx} cy={cy + 6} r="9" fill="#FDE047" fillOpacity="0.4" />
                <circle cx={cx} cy={cy + 6} r="5.5" fill="#FEF08A" stroke={INK} strokeWidth="2" />
                <rect x={cx - 2.5} y={cy - 1} width="5" height="4" rx="1" fill="#44403C" />
              </g>
            );
          })}
        </svg>
      );

    case 'lampki_zimowe':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M6 18Q32 40 58 18" stroke="#0284C7" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          {[14, 26, 38, 50].map((cx, idx) => {
            const cy = idx === 1 || idx === 2 ? 34 : 26;
            return (
              <g key={cx}>
                <circle cx={cx} cy={cy + 6} r="9" fill="#7DD3FC" fillOpacity="0.45" />
                <polygon
                  points={`${cx},${cy - 1} ${cx + 2.2},${cy + 4} ${cx + 7},${cy + 4} ${cx + 3},${cy + 7.5} ${cx + 4.5},${cy + 12.5} ${cx},${cy + 9.5} ${cx - 4.5},${cy + 12.5} ${cx - 3},${cy + 7.5} ${cx - 7},${cy + 4} ${cx - 2.2},${cy + 4}`}
                  fill="#E0F2FE"
                  stroke="#0284C7"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
        </svg>
      );

    case 'zyrandol_mosiadz':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <line x1="16" y1="6" x2="16" y2="26" stroke={INK} strokeWidth="2.2" />
          <line x1="32" y1="6" x2="32" y2="34" stroke={INK} strokeWidth="2.2" />
          <line x1="48" y1="6" x2="48" y2="26" stroke={INK} strokeWidth="2.2" />
          <path d="M8 29C8 20 24 20 24 29Z" fill="#EAB308" stroke={INK} strokeWidth="2" />
          <circle cx="16" cy="31" r="3.5" fill="#FEF08A" />
          <path d="M23 37C23 27 41 27 41 37Z" fill="#F59E0B" stroke={INK} strokeWidth="2.2" />
          <circle cx="32" cy="39" r="4" fill="#FEF08A" />
          <path d="M40 29C40 20 56 20 56 29Z" fill="#EAB308" stroke={INK} strokeWidth="2" />
          <circle cx="48" cy="31" r="3.5" fill="#FEF08A" />
        </svg>
      );

    case 'obraz_rzym':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="20" ry="4" fill={INK} fillOpacity="0.16" />
          <rect x="12" y="10" width="40" height="40" rx="5" fill="#92400E" stroke={INK} strokeWidth="2.8" />
          <rect x="17" y="15" width="30" height="30" rx="2" fill="#FDE68A" />
          <circle cx="32" cy="26" r="9" fill="#EA580C" />
          <path d="M19 42V33H45V42H19Z" fill="#FEF3C7" stroke={INK} strokeWidth="1.6" />
          <rect x="23" y="36" width="4" height="5" rx="2" fill="#9A3412" />
          <rect x="30" y="36" width="4" height="5" rx="2" fill="#9A3412" />
          <rect x="37" y="36" width="4" height="5" rx="2" fill="#9A3412" />
        </svg>
      );

    case 'obraz_wenecja':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="20" ry="4" fill={INK} fillOpacity="0.16" />
          <rect x="12" y="10" width="40" height="40" rx="5" fill="#0F2740" stroke={INK} strokeWidth="2.8" />
          <rect x="17" y="15" width="30" height="30" rx="2" fill="#7DD3FC" />
          <rect x="17" y="33" width="30" height="12" fill="#0284C7" />
          <rect x="21" y="21" width="9" height="12" fill="#FECDD3" stroke={INK} strokeWidth="1.2" />
          <rect x="36" y="19" width="6" height="14" fill="#FDE68A" stroke={INK} strokeWidth="1.2" />
          <path d="M21 38Q32 43 44 35L42 39Q32 45 22 40Z" fill="#1C1917" />
        </svg>
      );

    case 'obraz_amalfi':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="20" ry="4" fill={INK} fillOpacity="0.16" />
          <rect x="12" y="10" width="40" height="40" rx="5" fill="#0284C7" stroke={INK} strokeWidth="2.8" />
          <rect x="17" y="15" width="30" height="30" rx="2" fill="#38BDF8" />
          <rect x="17" y="34" width="30" height="11" fill="#0369A1" />
          <path d="M17 34V24L29 27L35 34Z" fill="#FDBA74" />
          <ellipse cx="37" cy="26" rx="6" ry="4.5" fill="#FDE047" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="42" cy="21" rx="4" ry="2" transform="rotate(-30 42 21)" fill="#16A34A" />
        </svg>
      );

    case 'glosnik_bialy':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="53" rx="20" ry="4" fill={INK} fillOpacity="0.16" />
          <rect x="14" y="19" width="36" height="31" rx="8" fill="#F8FAFC" stroke="#0F2740" strokeWidth="2.6" />
          <rect x="18" y="23" width="28" height="23" rx="5" fill="#E2E8F0" />
          <circle cx="32" cy="34.5" r="8" fill="#CBD5E1" stroke="#475569" strokeWidth="1.6" />
          <circle cx="32" cy="34.5" r="3" fill="#0284C7" />
          <circle cx="32" cy="21.5" r="1.4" fill="#38BDF8" />
        </svg>
      );

    case 'radio_vintage':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="53" rx="22" ry="4.5" fill={INK} fillOpacity="0.16" />
          <path d="M44 19L54 9" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="10" y="21" width="44" height="28" rx="6" fill="#9A6234" stroke={INK} strokeWidth="2.8" />
          <rect x="15" y="27" width="21" height="16" rx="3" fill="#451A03" />
          <line x1="17" y1="31" x2="34" y2="31" stroke="#D6B58B" strokeWidth="1.4" />
          <line x1="17" y1="35" x2="34" y2="35" stroke="#D6B58B" strokeWidth="1.4" />
          <line x1="17" y1="39" x2="34" y2="39" stroke="#D6B58B" strokeWidth="1.4" />
          <rect x="40" y="27" width="10" height="6" rx="2" fill="#FEF3C7" stroke={INK} strokeWidth="1.4" />
          <circle cx="45" cy="39" r="4.5" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    case 'gramofon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="21" ry="4.5" fill={INK} fillOpacity="0.16" />
          <rect x="14" y="38" width="36" height="13" rx="4" fill="#78350F" stroke={INK} strokeWidth="2.5" />
          <ellipse cx="32" cy="37" rx="14" ry="3.5" fill="#1C1917" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="32" cy="37" rx="4.5" ry="1.2" fill="#F59E0B" />
          <path d="M40 36C44 30 40 21 32 19" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 22L14 11Q18 24 28 29Z" fill="#F59E0B" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );

    case 'parasol_lazur':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M8 22H56L60 40H4L8 22Z" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2.6" strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${10 + i * 13} 22H${17 + i * 13}L${18 + i * 13} 40H${8 + i * 13}Z`}
              fill={i % 2 === 0 ? '#0284C7' : '#FFFFFF'}
            />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={10 + i * 8.8} cy="40" r="4.5" fill={i % 2 === 0 ? '#0284C7' : '#FFFFFF'} stroke="#0369A1" strokeWidth="1.6" />
          ))}
        </svg>
      );

    case 'parasol':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M8 22H56L60 40H4L8 22Z" fill="#FAF5EA" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${10 + i * 13} 22H${17 + i * 13}L${18 + i * 13} 40H${8 + i * 13}Z`}
              fill={i % 2 === 0 ? '#DC2626' : '#FAF5EA'}
            />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={10 + i * 8.8} cy="40" r="4.5" fill={i % 2 === 0 ? '#DC2626' : '#FAF5EA'} stroke={INK} strokeWidth="1.6" />
          ))}
        </svg>
      );

    case 'parasol_szmaragd':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <path d="M8 22H56L60 40H4L8 22Z" fill="#FEF3C7" stroke="#065F46" strokeWidth="2.6" strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${10 + i * 13} 22H${17 + i * 13}L${18 + i * 13} 40H${8 + i * 13}Z`}
              fill={i % 2 === 0 ? '#047857' : '#FEF3C7'}
            />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={10 + i * 8.8} cy="40" r="4.5" fill={i % 2 === 0 ? '#047857' : '#FEF3C7'} stroke="#CA8A04" strokeWidth="1.6" />
          ))}
        </svg>
      );

    case 'kot_bialy':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="51" rx="22" ry="5" fill={INK} fillOpacity="0.14" />
          <ellipse cx="35" cy="40" rx="18" ry="11" fill="#F8FAFC" stroke="#0F2740" strokeWidth="2.4" />
          <circle cx="22" cy="35" r="9.5" fill="#FFFFFF" stroke="#0F2740" strokeWidth="2.4" />
          <polygon points="15,29 18,19 23,27" fill="#E2E8F0" stroke="#0F2740" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="24,27 29,19 31,29" fill="#E2E8F0" stroke="#0F2740" strokeWidth="2" strokeLinejoin="round" />
          <path d="M17.5 36Q20 38 22 36M24 36Q26.5 38 28.5 36" stroke="#0F2740" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M16 42Q22 45 30 42" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
          <path d="M51 42Q58 36 52 30" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'kot_spioch':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="51" rx="22" ry="5" fill={INK} fillOpacity="0.16" />
          <ellipse cx="35" cy="40" rx="18" ry="11" fill="#F97316" stroke={INK} strokeWidth="2.6" />
          <circle cx="22" cy="35" r="9.5" fill="#FB923C" stroke={INK} strokeWidth="2.6" />
          <polygon points="15,29 18,19 23,27" fill="#EA580C" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="24,27 29,19 31,29" fill="#EA580C" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M17.5 36Q20 38 22 36M24 36Q26.5 38 28.5 36" stroke={INK} strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M51 42Q58 36 52 30" stroke="#C2410C" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <text x="41" y="21" fill="#0369A1" fontSize="11" fontWeight="900">zZ</text>
        </svg>
      );

    case 'piesek_spioch':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="51" rx="22" ry="5" fill={INK} fillOpacity="0.16" />
          <ellipse cx="36" cy="40" rx="17" ry="11" fill="#D97706" stroke={INK} strokeWidth="2.5" />
          <ellipse cx="36" cy="44" rx="12" ry="5" fill="#FEF3C7" />
          <circle cx="21" cy="35" r="9.5" fill="#F59E0B" stroke={INK} strokeWidth="2.5" />
          <ellipse cx="21" cy="38" rx="5.5" ry="4" fill="#FEF3C7" />
          {/* Big Corgi ears */}
          <ellipse cx="14" cy="24" rx="3.8" ry="6.5" transform="rotate(-18 14 24)" fill="#B45309" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="28" cy="24" rx="3.8" ry="6.5" transform="rotate(18 28 24)" fill="#B45309" stroke={INK} strokeWidth="1.8" />
          <circle cx="21" cy="37" r="1.8" fill={INK} />
          <path d="M16.5 33.5Q18.5 35 20 33.5M22 33.5Q24 35 25.5 33.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'vespa_lazur':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="53" rx="24" ry="4.5" fill={INK} fillOpacity="0.16" />
          <circle cx="17" cy="44" r="8.5" fill="#292524" stroke={INK} strokeWidth="2.2" />
          <circle cx="17" cy="44" r="3.5" fill="#E5E7EB" />
          <circle cx="47" cy="44" r="8.5" fill="#292524" stroke={INK} strokeWidth="2.2" />
          <circle cx="47" cy="44" r="3.5" fill="#E5E7EB" />
          <path d="M11 40Q18 26 30 30L37 38H44L45 21H52L53 41H11Z" fill="#0EA5E9" stroke="#075985" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="19" y="25" width="14" height="5" rx="2.5" fill="#78350F" stroke={INK} strokeWidth="1.8" />
          <circle cx="53" cy="20" r="3.8" fill="#FEF08A" stroke={INK} strokeWidth="1.8" />
        </svg>
      );

    case 'fiat_500':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="53" rx="25" ry="4.5" fill={INK} fillOpacity="0.16" />
          <path d="M8 42L12 28Q24 19 42 21L53 31L57 42H8Z" fill="#FACC15" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 30Q28 23 41 24L47 30H18Z" fill="#BAE6FD" stroke={INK} strokeWidth="1.8" />
          <line x1="33" y1="24" x2="33" y2="30" stroke={INK} strokeWidth="1.8" />
          <circle cx="19" cy="43" r="7" fill="#1C1917" stroke={INK} strokeWidth="2" />
          <circle cx="19" cy="43" r="2.8" fill="#E5E7EB" />
          <circle cx="46" cy="43" r="7" fill="#1C1917" stroke={INK} strokeWidth="2" />
          <circle cx="46" cy="43" r="2.8" fill="#E5E7EB" />
          <circle cx="55" cy="34" r="2.8" fill="#FEF08A" stroke={INK} strokeWidth="1.3" />
        </svg>
      );

    case 'vespa':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
          <ellipse cx="32" cy="53" rx="24" ry="4.5" fill={INK} fillOpacity="0.16" />
          <circle cx="17" cy="44" r="8.5" fill="#292524" stroke={INK} strokeWidth="2.2" />
          <circle cx="17" cy="44" r="3.5" fill="#E5E7EB" />
          <circle cx="47" cy="44" r="8.5" fill="#292524" stroke={INK} strokeWidth="2.2" />
          <circle cx="47" cy="44" r="3.5" fill="#E5E7EB" />
          <path d="M11 40Q18 26 30 30L37 38H44L45 21H52L53 41H11Z" fill="#DC2626" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="19" y="25" width="14" height="5" rx="2.5" fill="#451A03" stroke={INK} strokeWidth="1.8" />
          <circle cx="53" cy="20" r="3.8" fill="#FEF08A" stroke={INK} strokeWidth="1.8" />
        </svg>
      );
  }
};

/** Master artwork dispatcher for any Battle Pass reward card. */
export const SeasonRewardSvg: React.FC<{ reward: SeasonReward; className?: string }> = ({
  reward,
  className = 'w-14 h-14',
}) => {
  switch (reward.type) {
    case 'beans':
      return <BeansRewardSvg amount={reward.amount} className={className} />;
    case 'xp':
      return <XpRewardSvg className={className} />;
    case 'shield':
      return <ShieldRewardSvg className={className} />;
    case 'hearts':
      return <HeartsRewardSvg className={className} />;
    case 'cafe_item':
      return <CafeItemIconSvg itemId={reward.itemId} className={className} />;
    case 'path_skin':
      return <PathSkinRewardSvg skinId={reward.skinId} className={className} />;
    case 'title':
      return <TitleRewardSvg className={className} />;
    case 'postcard':
      return <PostcardRewardSvg postcardId={reward.postcardId} className={className} />;
  }
};
