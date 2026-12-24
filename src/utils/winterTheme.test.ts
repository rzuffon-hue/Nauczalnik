import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WINTER_SNOWFLAKES,
  getIceCrackPath,
  getNextThemeMode,
  isValidThemeMode,
  isWinterTheme,
} from './winterTheme';

test('getNextThemeMode cycles cleanly through light, dark, duo, and winter', () => {
  assert.equal(getNextThemeMode('light'), 'dark');
  assert.equal(getNextThemeMode('dark'), 'duo');
  assert.equal(getNextThemeMode('duo'), 'winter');
  assert.equal(getNextThemeMode('winter'), 'light');
});

test('isValidThemeMode and isWinterTheme recognize winter mode accurately', () => {
  assert.equal(isValidThemeMode('winter'), true);
  assert.equal(isValidThemeMode('light'), true);
  assert.equal(isValidThemeMode('unknown'), false);
  assert.equal(isWinterTheme('winter'), true);
  assert.equal(isWinterTheme('duo'), false);
});

test('getIceCrackPath returns deterministic valid SVG path data for any seed', () => {
  const first = getIceCrackPath(0);
  assert.equal(first, getIceCrackPath(4));
  assert.equal(getIceCrackPath(-1), getIceCrackPath(1));
  assert.ok(first.startsWith('M'));
  assert.ok(first.includes('L'));
});

test('WINTER_SNOWFLAKES stays bounded and inside viewport percentage bounds', () => {
  assert.ok(WINTER_SNOWFLAKES.length >= 16 && WINTER_SNOWFLAKES.length <= 32);
  for (const flake of WINTER_SNOWFLAKES) {
    assert.ok(flake.leftPct > 0 && flake.leftPct < 100);
    assert.ok(flake.sizePx >= 2 && flake.sizePx <= 10);
    assert.ok(flake.durationSec >= 8);
  }
});
