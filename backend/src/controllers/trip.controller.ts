import type { Request, Response } from "express";

import {
  createTrip,
  getUserTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  type CreateTripInput,
} from "../services/trip.service.js";

const validStatuses = [
  "PLANNING",
  "UPCOMING",
  "COMPLETED",
];

// Validate non-empty strings
function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

// Validate optional text fields
function isOptionalText(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    typeof value === "string"
  );
}

// Validate optional budget values
function isValidBudget(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0)
  );
}

// Validate optional date values
function isValidOptionalDate(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === "" ||
    (typeof value === "string" &&
      !Number.isNaN(Date.parse(value)))
  );
}

// Ensure end date is not before start date
function isValidDateRange(
  startDate: unknown,
  endDate: unknown
): boolean {
  if (
    typeof startDate !== "string" ||
    !startDate ||
    typeof endDate !== "string" ||
    !endDate
  ) {
    return true;
  }

  return new Date(endDate).getTime() >=
    new Date(startDate).getTime();
}

// Create a new trip
export async function createTripController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const body = req.body as Record<string, unknown>;

    if (
      !isNonEmptyString(body.title) ||
      !isNonEmptyString(body.destination) ||
      !isNonEmptyString(body.country) ||
      !isNonEmptyString(body.duration)
    ) {
      return res.status(400).json({
        message: "Title, destination, country and duration are required.",
      });
    }

    const activities = body.activities ?? [];
    const itineraryText = body.itineraryText ?? [];

    if (
      !Array.isArray(activities) ||
      !activities.every((item) => typeof item === "string") ||
      !Array.isArray(itineraryText) ||
      !itineraryText.every((item) => typeof item === "string")
    ) {
      return res.status(400).json({
        message: "Activities and itineraryText must be arrays of strings.",
      });
    }

    if (
      body.status !== undefined &&
      !validStatuses.includes(String(body.status))
    ) {
      return res.status(400).json({
        message: "Invalid trip status.",
      });
    }

    // Validate optional text fields
    if (
      !isOptionalText(body.departureCity) ||
      !isOptionalText(body.image)
    ) {
      return res.status(400).json({
        message: "Departure city and image must be strings or null.",
      });
    }

    // Validate budgets
    if (
      !isValidBudget(body.budget) ||
      !isValidBudget(body.budgetLimit)
    ) {
      return res.status(400).json({
        message: "Budgets must be valid non-negative numbers.",
      });
    }

    // Validate dates
    if (
      !isValidOptionalDate(body.startDate) ||
      !isValidOptionalDate(body.endDate)
    ) {
      return res.status(400).json({
        message: "Please provide valid trip dates.",
      });
    }

    // Validate date range
    if (!isValidDateRange(body.startDate, body.endDate)) {
      return res.status(400).json({
        message: "End date cannot be earlier than start date.",
      });
    }

    const input: CreateTripInput = {
      title: body.title.trim(),
      destination: body.destination.trim(),
      country: body.country.trim(),
      duration: body.duration.trim(),
      travelers: Number(body.travelers),
      departureCity:
        typeof body.departureCity === "string"
          ? body.departureCity
          : null,
      startDate:
        typeof body.startDate === "string"
          ? body.startDate
          : null,
      endDate:
        typeof body.endDate === "string"
          ? body.endDate
          : null,
      budget:
        typeof body.budget === "number"
          ? body.budget
          : null,
      budgetLimit:
        typeof body.budgetLimit === "number"
          ? body.budgetLimit
          : null,
      image:
        typeof body.image === "string"
          ? body.image
          : null,
      activities,
      itineraryText,
      status: body.status as CreateTripInput["status"],
    };

    const trip = await createTrip(userId, input);

    return res.status(201).json({
      success: true,
      message: "Trip created successfully.",
      data: trip,
    });
  } catch (error) {
    console.error("Create trip error:", error);

    return res.status(500).json({
      message: "Unable to create trip.",
    });
  }
}

// Get all trips belonging to the logged-in user
export async function getTripsController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const trips = await getUserTrips(userId);

    return res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (error) {
    console.error("Get trips error:", error);

    return res.status(500).json({
      message: "Unable to retrieve trips.",
    });
  }
}

// Get one specific trip
export async function getTripController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const tripParam = req.params.id;

    const tripId = Array.isArray(tripParam)
      ? tripParam[0]
      : tripParam;

    if (!tripId) {
      return res.status(400).json({
        message: "Invalid trip ID.",
      });
    }

    const trip = await getTripById(userId, tripId);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    console.error("Get trip error:", error);

    return res.status(500).json({
      message: "Unable to retrieve trip.",
    });
  }
}

// Update an existing trip
export async function updateTripController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const tripParam = req.params.id;
    const tripId = Array.isArray(tripParam)
      ? tripParam[0]
      : tripParam;

    if (!tripId) {
      return res.status(400).json({
        message: "Invalid trip ID.",
      });
    }

    const body = (req.body ?? {}) as Record<string, unknown>;

    // Allow only supported fields
    const allowedFields = [
      "title",
      "destination",
      "country",
      "departureCity",
      "startDate",
      "endDate",
      "duration",
      "travelers",
      "budget",
      "budgetLimit",
      "image",
      "activities",
      "itineraryText",
      "status",
    ];

    const invalidFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        message: "Request contains unsupported fields.",
        fields: invalidFields,
      });
    }

    const input: Partial<CreateTripInput> = {};

    // Validate required text fields when provided
    const requiredTextFields = [
      "title",
      "destination",
      "country",
      "duration",
    ] as const;

    for (const field of requiredTextFields) {
      if (field in body) {
        if (!isNonEmptyString(body[field])) {
          return res.status(400).json({
            message: `${field} must be a non-empty string.`,
          });
        }

        input[field] = body[field].trim();
      }
    }

    // Validate optional text fields
    for (const field of ["departureCity", "image"] as const) {
      if (field in body) {
        if (!isOptionalText(body[field])) {
          return res.status(400).json({
            message: `${field} must be a string or null.`,
          });
        }

        input[field] = body[field] as string | null;
      }
    }

    // Validate travelers
    if ("travelers" in body) {
      if (
        !Number.isInteger(body.travelers) ||
        Number(body.travelers) < 1 ||
        Number(body.travelers) > 20
      ) {
        return res.status(400).json({
          message: "Travelers must be between 1 and 20.",
        });
      }

      input.travelers = Number(body.travelers);
    }

    // Validate budgets
    for (const field of ["budget", "budgetLimit"] as const) {
      if (field in body) {
        if (!isValidBudget(body[field])) {
          return res.status(400).json({
            message: `${field} must be a non-negative number or null.`,
          });
        }

        input[field] = body[field] as number | null;
      }
    }

    // Validate dates
    for (const field of ["startDate", "endDate"] as const) {
      if (field in body) {
        if (!isValidOptionalDate(body[field])) {
          return res.status(400).json({
            message: `${field} must contain a valid date.`,
          });
        }

        input[field] =
          typeof body[field] === "string" && body[field]
            ? body[field]
            : null;
      }
    }

    // Validate date range when both dates are provided
    if (
      "startDate" in body &&
      "endDate" in body &&
      !isValidDateRange(body.startDate, body.endDate)
    ) {
      return res.status(400).json({
        message: "End date cannot be earlier than start date.",
      });
    }

    // Validate activities and itinerary text
    for (const field of ["activities", "itineraryText"] as const) {
      if (field in body) {
        if (
          !Array.isArray(body[field]) ||
          !body[field].every((item) => typeof item === "string")
        ) {
          return res.status(400).json({
            message: `${field} must be an array of strings.`,
          });
        }

        input[field] = (body[field] as string[]).map((item) =>
          item.trim()
        );
      }
    }

    // Validate status
    if ("status" in body) {
      if (!validStatuses.includes(String(body.status))) {
        return res.status(400).json({
          message: "Invalid trip status.",
        });
      }

      input.status = body.status as CreateTripInput["status"];
    }

    if (Object.keys(input).length === 0) {
      return res.status(400).json({
        message: "Provide at least one valid field to update.",
      });
    }

    const trip = await updateTrip(userId, tripId, input);

    if (!trip) {
      return res.status(404).json({
        message: "Trip not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Trip updated successfully.",
      data: trip,
    });

  } catch (error) {
    console.error("Update trip error:", error);

    return res.status(500).json({
      message: "Unable to update trip.",
    });
  }
}

// Delete a trip
export async function deleteTripController(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const tripParam = req.params.id;

    const tripId = Array.isArray(tripParam)
      ? tripParam[0]
      : tripParam;

    if (!tripId) {
      return res.status(400).json({
        message: "Invalid trip ID.",
      });
    }

    const deleted = await deleteTrip(userId, tripId);

    if (!deleted) {
      return res.status(404).json({
        message: "Trip not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Trip deleted successfully.",
    });
  } catch (error) {
    console.error("Delete trip error:", error);

    return res.status(500).json({
      message: "Unable to delete trip.",
    });
  }
}