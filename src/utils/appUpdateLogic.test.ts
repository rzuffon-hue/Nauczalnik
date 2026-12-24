import test from 'node:test';
import assert from 'node:assert/strict';
import { withCacheBustVersion } from './appUpdateLogic';

test('withCacheBustVersion appends version parameter without dropping query or hash', () => {
  assert.equal(withCacheBustVersion('/icon.svg', 123), '/icon.svg?v=123');
  assert.equal(
    withCacheBustVersion('/pwa-192x192.png?foo=bar#top', 456),
    '/pwa-192x192.png?foo=bar&v=456#top'
  );
  assert.equal(
    withCacheBustVersion('/manifest.webmanifest?v=1', 999),
    '/manifest.webmanifest?v=999'
  );
});

test('withCacheBustVersion leaves data and blob URLs untouched', () => {
  const dataUrl = 'data:image/svg+xml;base64,AAAA';
  assert.equal(withCacheBustVersion(dataUrl, 123), dataUrl);
  assert.equal(withCacheBustVersion('blob:https://example.com/1', 123), 'blob:https://example.com/1');
});
