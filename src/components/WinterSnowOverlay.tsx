import React from 'react';
import { WINTER_SNOWFLAKES } from '../utils/winterTheme';

/**
 * Lightweight, non-interactive CSS snowfall overlay shown only in the winter theme.
 */
export const WinterSnowOverlay: React.FC = () => (
  <div
    aria-hidden="true"
    className="winter-snow-layer pointer-events-none fixed inset-0 z-30 overflow-hidden"
  >
    {WINTER_SNOWFLAKES.map((flake) => (
      <span
        key={flake.id}
        className="winter-snowflake"
        style={{
          left: `${flake.leftPct}%`,
          width: `${flake.sizePx}px`,
          height: `${flake.sizePx}px`,
          opacity: flake.opacity,
          animationDuration: `${flake.durationSec}s`,
          animationDelay: `${flake.delaySec}s`,
          ['--snow-drift' as string]: `${flake.driftPx}px`,
        }}
      />
    ))}
  </div>
);
