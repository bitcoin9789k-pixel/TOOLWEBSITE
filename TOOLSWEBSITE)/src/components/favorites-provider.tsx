"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type FavoritesContextValue = {
  favoriteIds: number[];
  loading: boolean;
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number) => Promise<void>;
  refreshFavorites: () => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextValue>({
  favoriteIds: [],
  loading: true,
  isFavorite: () => false,
  toggleFavorite: async () => {},
  refreshFavorites: async () => {},
});

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshFavorites = useCallback(async () => {
    try {
      const response = await fetch("/api/favorites", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { ids?: number[] };
      setFavoriteIds(Array.isArray(data.ids) ? data.ids : []);
    } catch {
      // Keep current state on transient network failures.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshFavorites();
  }, [refreshFavorites]);

  const isFavorite = useCallback((id: number) => favoriteIds.includes(id), [favoriteIds]);

  const toggleFavorite = useCallback(async (id: number) => {
    const alreadySaved = favoriteIds.includes(id);
    setFavoriteIds((previous) =>
      alreadySaved ? previous.filter((value) => value !== id) : [id, ...previous]
    );
    try {
      const response = await fetch(alreadySaved ? `/api/favorites?itemId=${id}` : "/api/favorites", {
        method: alreadySaved ? "DELETE" : "POST",
        headers: alreadySaved ? undefined : { "Content-Type": "application/json" },
        body: alreadySaved ? undefined : JSON.stringify({ itemId: id }),
      });
      if (!response.ok) throw new Error("Failed to update favorites");
    } catch {
      setFavoriteIds((previous) =>
        alreadySaved ? [...previous, id] : previous.filter((value) => value !== id)
      );
    }
  }, [favoriteIds]);

  return (
    <FavoritesContext.Provider value={{ favoriteIds, loading, isFavorite, toggleFavorite, refreshFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
