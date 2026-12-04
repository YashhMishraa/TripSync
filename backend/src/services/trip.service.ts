import { prisma } from "../config/database.js";

export type TripStatusValue =
  | "PLANNING"
  | "UPCOMING"
  | "COMPLETED";

export interface CreateTripInput {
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
  status?: TripStatusValue;
}

// Create a new trip
export async function createTrip(
  userId: string,
  input: CreateTripInput
) {
  const {
    startDate,
    endDate,
    ...otherDetails
  } = input;

  return prisma.trip.create({
    data: {
      ...otherDetails,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      userId,
    },
  });
}

// Get all trips belonging to a user
export async function getUserTrips(userId: string) {
  return prisma.trip.findMany({
    where: { userId },
    include: {
      itinerary: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Get one specific trip
export async function getTripById(
  userId: string,
  tripId: string
) {
  return prisma.trip.findFirst({
    where: {
      id: tripId,
      userId,
    },
    include: {
      itinerary: true,
    },
  });
}

// Update a trip
export async function updateTrip(
  userId: string,
  tripId: string,
  input: Partial<CreateTripInput>
) {
  const existingTrip = await prisma.trip.findFirst({
    where: {
      id: tripId,
      userId,
    },
  });

  if (!existingTrip) {
    return null;
  }

  const {
    startDate,
    endDate,
    ...otherDetails
  } = input;

  return prisma.trip.update({
    where: { id: tripId },
    data: {
      ...otherDetails,
      ...(startDate !== undefined && {
        startDate: startDate ? new Date(startDate) : null,
      }),
      ...(endDate !== undefined && {
        endDate: endDate ? new Date(endDate) : null,
      }),
    },
  });
}

// Delete a trip
export async function deleteTrip(
  userId: string,
  tripId: string
) {
  const result = await prisma.trip.deleteMany({
    where: {
      id: tripId,
      userId,
    },
  });

  return result.count > 0;
}