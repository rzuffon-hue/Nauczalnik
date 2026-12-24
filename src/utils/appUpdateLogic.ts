export type AppUpdateStatus = 'idle' | 'checking' | 'refreshing' | 'error';

export const APP_ICON_ASSET_URLS = [
  '/manifest.webmanifest',
  '/icon.svg',
  '/apple-touch-icon.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
] as const;

export function withCacheBustVersion(href: string, version: number): string {
  const safeHref = href.trim();
  if (!safeHref || safeHref.startsWith('data:') || safeHref.startsWith('blob:')) {
    return safeHref;
  }
  const hashIdx = safeHref.indexOf('#');
  const hash = hashIdx >= 0 ? safeHref.slice(hashIdx) : '';
  const withoutHash = hashIdx >= 0 ? safeHref.slice(0, hashIdx) : safeHref;

  const queryIdx = withoutHash.indexOf('?');
  const pathPart = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
  const queryPart = queryIdx >= 0 ? withoutHash.slice(queryIdx + 1) : '';

  const params = new URLSearchParams(queryPart);
  params.set('v', String(version));
  return `${pathPart}?${params.toString()}${hash}`;
}

export function refreshIconAndManifestLinks(
  doc: Document,
  version: number = Date.now()
): number {
  const selector =
    'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"], link[rel="manifest"]';
  const links = Array.from(doc.querySelectorAll<HTMLLinkElement>(selector));
  let updated = 0;

  for (const link of links) {
    const rawHref = link.getAttribute('href');
    if (!rawHref) continue;
    const nextHref = withCacheBustVersion(rawHref, version);
    if (nextHref !== rawHref) {
      link.setAttribute('href', nextHref);
      updated += 1;
    }
  }
  return updated;
}

export interface PerformAppUpdateResult {
  clearedCaches: number;
  updatedWorkers: number;
  refreshedLinks: number;
}

/**
 * Forces a safe in-place PWA refresh without clearing user localStorage progress:
 * 1. Updates Service Worker registrations and promotes any waiting worker.
 * 2. Clears browser Cache Storage entries so stale bundles/icons cannot persist.
 * 3. Re-fetches manifest & icon assets with cache: 'reload' and busts <link> hrefs.
 * 4. Reloads the current app window so the newest bundle activates immediately.
 */
export async function performInPlaceAppUpdate(options?: {
  reloadPage?: boolean;
  version?: number;
}): Promise<PerformAppUpdateResult> {
  const reloadPage = options?.reloadPage ?? true;
  const version = options?.version ?? Date.now();
  let updatedWorkers = 0;
  let clearedCaches = 0;
  let refreshedLinks = 0;

  if (typeof window === 'undefined') {
    return { clearedCaches, updatedWorkers, refreshedLinks };
  }

  // 1. Check & activate Service Worker updates
  if ('serviceWorker' in navigator && navigator.serviceWorker?.getRegistrations) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.allSettled(
        registrations.map(async (reg) => {
          await reg.update();
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          updatedWorkers += 1;
        })
      );
    } catch {
      // Ignore transient SW registration failures and still refresh caches/assets
    }
  }

  // 2. Clear Cache Storage (preserves localStorage progress, profile, streak, coffee beans)
  if ('caches' in window && window.caches?.keys) {
    try {
      const keys = await window.caches.keys();
      const results = await Promise.allSettled(
        keys.map((key) => window.caches.delete(key))
      );
      clearedCaches = results.filter(
        (r) => r.status === 'fulfilled' && r.value
      ).length;
    } catch {
      // Ignore restricted cache environments
    }
  }

  // 3. Refresh HTTP cache for manifest & icon files + bust link tags in DOM
  if (typeof document !== 'undefined') {
    refreshedLinks = refreshIconAndManifestLinks(document, version);
  }
  if (typeof fetch === 'function') {
    await Promise.allSettled(
      APP_ICON_ASSET_URLS.map((url) =>
        fetch(url, { cache: 'reload' }).catch(() => undefined)
      )
    );
  }

  // 4. Reload in-place so the newest app version takes effect without closing the PWA
  if (reloadPage) {
    window.location.reload();
  }

  return { clearedCaches, updatedWorkers, refreshedLinks };
}
