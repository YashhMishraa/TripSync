import api from "./api";

export interface ItineraryItem {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  date: string;
  startTime: string | null;
  endTime: string | null;
  createdAt: string;
  tripId: string;
}

export interface CreateItineraryData {
  title: string;
  description?: string | null;
  location?: string | null;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
}

export type UpdateItineraryData = Partial<CreateItineraryData>;

// Fetch itinerary items
export async function fetchItinerary(
  tripId: string
): Promise<ItineraryItem[]> {
  const response = await api.get(
    `/trips/${tripId}/itinerary`
  );

  return response.data.itinerary;
}

// Add itinerary item
export async function createItineraryItem(
  tripId: string,
  data: CreateItineraryData
): Promise<ItineraryItem> {
  const response = await api.post(
    `/trips/${tripId}/itinerary`,
    data
  );

  return response.data.item;
}

// Update itinerary item
export async function updateItineraryItem(
  tripId: string,
  itemId: string,
  data: UpdateItineraryData
): Promise<ItineraryItem> {
  const response = await api.put(
    `/trips/${tripId}/itinerary/${itemId}`,
    data
  );

  return response.data.item;
}

// Delete itinerary item
export async function deleteItineraryItem(
  tripId: string,
  itemId: string
): Promise<void> {
  await api.delete(
    `/trips/${tripId}/itinerary/${itemId}`
  );
}