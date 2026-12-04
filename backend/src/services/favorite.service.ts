import { prisma } from "../config/database.js";

// Get all favorites belonging to a user
export async function getUserFavorites(userId: string) {
  return prisma.favorite.findMany({
    where: {
      userId,
    },
    include: {
      destination: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Add a destination to favorites
export async function addUserFavorite(
  userId: string,
  destinationId: string
) {
  const destination = await prisma.destination.findUnique({
    where: {
      id: destinationId,
    },
  });

  if (!destination) {
    return null;
  }

  return prisma.favorite.upsert({
    where: {
      userId_destinationId: {
        userId,
        destinationId,
      },
    },
    update: {},
    create: {
      userId,
      destinationId,
    },
    include: {
      destination: true,
    },
  });
}

// Remove a destination from favorites
export async function removeUserFavorite(
  userId: string,
  destinationId: string
) {
  return prisma.favorite.deleteMany({
    where: {
      userId,
      destinationId,
    },
  });
}