import api from "./api";
import type { Destination } from "../types/destination";

interface FavoritesResponse {
  success: boolean;
  count: number;
  data: Destination[];
}

interface FavoriteResponse {
  success: boolean;
  message: string;
  data: Destination;
}

// Retrieve logged-in user's favorites
export async function fetchFavorites(): Promise<Destination[]> {
  const response = await api.get<FavoritesResponse>("/favorites");

  return response.data.data;
}

// Add a destination to favorites
export async function addFavorite(
  destinationId: string
): Promise<Destination> {
  const response = await api.post<FavoriteResponse>(
    `/favorites/${encodeURIComponent(destinationId)}`
  );

  return response.data.data;
}

// Remove a destination from favorites
export async function removeFavorite(
  destinationId: string
): Promise<void> {
  await api.delete(
    `/favorites/${encodeURIComponent(destinationId)}`
  );
}
