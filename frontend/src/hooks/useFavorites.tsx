import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type ReactElement,
} from "react";

import { useNavigate } from "react-router";

import { useAuth } from "../context/AuthContext";

import {
  fetchFavorites,
  addFavorite,
  removeFavorite,
} from "../services/favorite.service";

type FavoritesContextType = {
  favorites: string[];
  toggleFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
  isLoading: boolean;
  error: string | null;
};

const FavoritesContext = createContext<
  FavoritesContextType | undefined
>(undefined);

export function FavoritesProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const navigate = useNavigate();

  const { user, isLoading: authLoading } = useAuth();

  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id;

  // Load favorites whenever the authenticated user changes
  useEffect(() => {
    let isActive = true;

    const loadFavorites = async () => {
      if (authLoading) return;

      if (!userId) {
        setFavorites([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const data = await fetchFavorites();

        if (isActive) {
          setFavorites(data.map((destination) => destination.id));
        }
      } catch (err) {
        console.error("Unable to load favorites:", err);

        if (isActive) {
          setFavorites([]);
          setError("Unable to load your favorites.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadFavorites();

    return () => {
      isActive = false;
    };
  }, [userId, authLoading]);

  // Add or remove a favorite
  const toggleFavorite = useCallback(
    async (id: string) => {
      if (!userId) {
        navigate("/login");
        return;
      }

      try {
        setError(null);

        if (favorites.includes(id)) {
          await removeFavorite(id);

          setFavorites((previous) =>
            previous.filter((item) => item !== id)
          );
        } else {
          await addFavorite(id);

          setFavorites((previous) =>
            previous.includes(id)
              ? previous
              : [...previous, id]
          );
        }
      } catch (err) {
        console.error("Unable to update favorite:", err);
        setError("Unable to update favorites. Please try again.");
      }
    },
    [favorites, userId, navigate]
  );

  // Check whether a destination is a favorite
  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites]
  );

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite,
        isLoading,
        error,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error(
      "useFavorites must be used inside FavoritesProvider"
    );
  }

  return context;
}