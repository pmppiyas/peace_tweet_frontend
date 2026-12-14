'use client';

import { useEffect } from 'react';

/**
 * Unregisters any legacy PWA service workers so only direct APK downloads are offered.
 */
export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          for (const registration of registrations) {
            registration.unregister().catch(() => {});
          }
        })
        .catch(() => {});
    }
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => {
          for (const key of keys) {
            if (key.startsWith('peacetweet-cache')) {
              caches.delete(key).catch(() => {});
            }
          }
        })
        .catch(() => {});
    }
  }, []);

  return null;
}
