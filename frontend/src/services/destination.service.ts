import api from "./api";
import type { Destination } from "../types/destination";

export interface DestinationFilters {
  search?: string;
  country?: string;
  category?: string;
  minBudget?: number;
  maxBudget?: number;
  minRating?: number;
}

interface DestinationResponse {
  success: boolean;
  count: number;
  data: Destination[];
}

interface SingleDestinationResponse {
  success: boolean;
  data: Destination;
}

export async function fetchDestinations(
  filters?: DestinationFilters
): Promise<Destination[]> {
  const response = await api.get<DestinationResponse>(
    "/destinations",
    {
      params: filters,
    }
  );

  return response.data.data;
}

export async function fetchDestinationBySlug(
  slug: string
): Promise<Destination> {
  const response = await api.get<SingleDestinationResponse>(
    `/destinations/${encodeURIComponent(slug)}`
  );

  return response.data.data;
}