import { prisma } from "../config/database.js";

interface DestinationFilters {
  search?: string;
  country?: string;
  category?: string;
  minBudget?: number;
  maxBudget?: number;
  minRating?: number;
}

export async function getAllDestinations(
  filters: DestinationFilters
) {
  const {
    search,
    country,
    category,
    minBudget,
    maxBudget,
    minRating,
  } = filters;

  return prisma.destination.findMany({
    where: {
      ...(search && {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            country: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      }),

      ...(country && { country }),

      ...(category && { category }),

      ...((minBudget !== undefined || maxBudget !== undefined) && {
        budget: {
          ...(minBudget !== undefined && { gte: minBudget }),
          ...(maxBudget !== undefined && { lte: maxBudget }),
        },
      }),

      ...(minRating !== undefined && {
        rating: {
          gte: minRating,
        },
      }),
    },
    orderBy: {
      name: "asc",
    },
  });
}

export async function getDestinationBySlug(slug: string) {
  return prisma.destination.findUnique({
    where: { slug },
  });
}