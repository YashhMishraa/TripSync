import { prisma } from "../config/database.js";

export interface CreateItineraryInput {
  title: string;
  description?: string | null;
  location?: string | null;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
}

export type UpdateItineraryInput = Partial<CreateItineraryInput>;

// Check whether the trip belongs to the logged-in user
async function verifyTripOwnership(
  userId: string,
  tripId: string
) {
  return prisma.trip.findFirst({
    where: {
      id: tripId,
      userId,
    },
    select: {
      id: true,
    },
  });
}

// Get all itinerary activities for a trip
export async function getTripItinerary(
  userId: string,
  tripId: string
) {
  const trip = await verifyTripOwnership(userId, tripId);

  if (!trip) {
    return null;
  }

  return prisma.itineraryItem.findMany({
    where: {
      tripId,
    },
    orderBy: {
      date: "asc",
    },
  });
}

// Add an activity to a trip
export async function createItineraryItem(
  userId: string,
  tripId: string,
  input: CreateItineraryInput
) {
  const trip = await verifyTripOwnership(userId, tripId);

  if (!trip) {
    return null;
  }

  return prisma.itineraryItem.create({
    data: {
      title: input.title,
      description: input.description ?? null,
      location: input.location ?? null,
      date: new Date(input.date),
      startTime: input.startTime ?? null,
      endTime: input.endTime ?? null,
      tripId,
    },
  });
}

// Update an itinerary activity
export async function updateItineraryItem(
  userId: string,
  tripId: string,
  itemId: string,
  input: UpdateItineraryInput
) {
  const trip = await verifyTripOwnership(userId, tripId);

  if (!trip) {
    return null;
  }

  const existingItem = await prisma.itineraryItem.findFirst({
    where: {
      id: itemId,
      tripId,
    },
  });

  if (!existingItem) {
    return null;
  }

  const { date, ...otherDetails } = input;

  return prisma.itineraryItem.update({
    where: {
      id: itemId,
    },
    data: {
      ...otherDetails,
      ...(date !== undefined && {
        date: new Date(date),
      }),
    },
  });
}

// Delete an itinerary activity
export async function deleteItineraryItem(
  userId: string,
  tripId: string,
  itemId: string
) {
  const trip = await verifyTripOwnership(userId, tripId);

  if (!trip) {
    return false;
  }

  const result = await prisma.itineraryItem.deleteMany({
    where: {
      id: itemId,
      tripId,
    },
  });

  return result.count > 0;
}