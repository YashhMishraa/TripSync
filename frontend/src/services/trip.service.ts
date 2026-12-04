import api from "./api";

export type TripStatus = "PLANNING" | "UPCOMING" | "COMPLETED";

export interface Trip {
  id: string;
  title: string;
  destination: string;
  country: string;
  departureCity: string | null;
  startDate: string | null;
  endDate: string | null;
  duration: string;
  travelers: number;
  budget: number | null;
  budgetLimit: number | null;
  image: string | null;
  activities: string[];
  itineraryText: string[];
  status: TripStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripData {
  title: string;
  destination: string;
  country: string;
  departureCity?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  duration: string;
  travelers: number;
  budget?: number | null;
  budgetLimit?: number | null;
  image?: string | null;
  activities: string[];
  itineraryText: string[];
  status?: TripStatus;
}

interface TripsResponse {
  success: boolean;
  count: number;
  data: Trip[];
}

interface TripResponse {
  success: boolean;
  message?: string;
  data: Trip;
}

// Create a trip
export async function createTrip(
  tripData: CreateTripData
): Promise<Trip> {
  const response = await api.post<TripResponse>(
    "/trips",
    tripData
  );

  return response.data.data;
}

// Retrieve all user trips
export async function fetchTrips(): Promise<Trip[]> {
  const response = await api.get<TripsResponse>("/trips");

  return response.data.data;
}

// Retrieve one trip
export async function fetchTripById(
  id: string
): Promise<Trip> {
  const response = await api.get<TripResponse>(
    `/trips/${encodeURIComponent(id)}`
  );

  return response.data.data;
}

// Update a trip
export async function updateTrip(
  id: string,
  tripData: Partial<CreateTripData>
): Promise<Trip> {
  const response = await api.put<TripResponse>(
    `/trips/${encodeURIComponent(id)}`,
    tripData
  );

  return response.data.data;
}

// Delete a trip
export async function deleteTrip(id: string): Promise<void> {
  await api.delete(`/trips/${encodeURIComponent(id)}`);
}