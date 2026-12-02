import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

export const FAVORITES_STORAGE_KEY = 'cp:favorites:v1';

interface FavoritesSnapshot {
  favoriteIds: ReadonlySet<string>;
  isLoaded: boolean;
}

let snapshot: FavoritesSnapshot = {
  favoriteIds: new Set<string>(),
  isLoaded: false,
};

let hydrationStarted = false;
let storeVersion = 0;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getFavoritesSnapshot(): FavoritesSnapshot {
  return snapshot;
}

function parseStoredFavorites(raw: string | null): { ids: Set<string>; isValid: boolean } {
  if (raw === null) {
    return { ids: new Set<string>(), isValid: true };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      !Array.isArray(parsed) ||
      parsed.some((entry) => typeof entry !== 'string' || entry.trim().length === 0)
    ) {
      return { ids: new Set<string>(), isValid: false };
    }
    return { ids: new Set<string>(parsed), isValid: true };
  } catch {
    return { ids: new Set<string>(), isValid: false };
  }
}

function ensureHydrated(): void {
  if (hydrationStarted) {
    return;
  }
  hydrationStarted = true;
  const versionAtStart = storeVersion;

  AsyncStorage.getItem(FAVORITES_STORAGE_KEY)
    .then((raw) => {
      if (storeVersion !== versionAtStart) {
        snapshot = { ...snapshot, isLoaded: true };
        emitChange();
        return;
      }
      const { ids, isValid } = parseStoredFavorites(raw);
      if (!isValid) {
        AsyncStorage.setItem(FAVORITES_STORAGE_KEY, '[]').catch(() => {});
      }
      snapshot = { favoriteIds: ids, isLoaded: true };
      emitChange();
    })
    .catch(() => {
      if (storeVersion !== versionAtStart) {
        snapshot = { ...snapshot, isLoaded: true };
        emitChange();
        return;
      }
      snapshot = { favoriteIds: new Set<string>(), isLoaded: true };
      emitChange();
    });
}

/**
 * Optimistically toggles a product ID in the shared favorites store and persists to AsyncStorage.
 */
export function toggleFavorite(productId: string): void {
  storeVersion += 1;
  const nextIds = new Set(snapshot.favoriteIds);
  if (nextIds.has(productId)) {
    nextIds.delete(productId);
  } else {
    nextIds.add(productId);
  }

  snapshot = { ...snapshot, favoriteIds: nextIds };
  emitChange();

  AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([...nextIds])).catch(() => {});
}

/**
 * Subscribes to whether a single product ID is favorited without re-rendering when other IDs change.
 */
export function useIsFavorite(productId: string): boolean {
  useEffect(() => {
    ensureHydrated();
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => snapshot.favoriteIds.has(productId),
    () => false,
  );
}

export interface UseFavoritesResult {
  favoriteIds: ReadonlySet<string>;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => void;
  isLoaded: boolean;
}

/**
 * Shared favorites store backed by AsyncStorage ('cp:favorites:v1') with optimistic updates.
 */
export function useFavorites(): UseFavoritesResult {
  const current = useSyncExternalStore(subscribe, getFavoritesSnapshot, getFavoritesSnapshot);

  useEffect(() => {
    ensureHydrated();
  }, []);

  const isFavorite = useCallback(
    (productId: string) => current.favoriteIds.has(productId),
    [current.favoriteIds],
  );

  return {
    favoriteIds: current.favoriteIds,
    isFavorite,
    toggleFavorite,
    isLoaded: current.isLoaded,
  };
}

/**
 * Resets module-level favorites state between Jest tests.
 */
export function __resetFavoritesStoreForTests(): void {
  snapshot = {
    favoriteIds: new Set<string>(),
    isLoaded: false,
  };
  hydrationStarted = false;
  storeVersion = 0;
  listeners.clear();
}
