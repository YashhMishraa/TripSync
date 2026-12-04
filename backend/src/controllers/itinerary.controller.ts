import type { Request, Response } from "express";

import {
  getTripItinerary,
  createItineraryItem,
  updateItineraryItem,
  deleteItineraryItem,
  type UpdateItineraryInput,
} from "../services/itinerary.service.js";

// Safely read route parameters
function getParam(value: string | string[] | undefined): string | null {
  return typeof value === "string" ? value : null;
}

// Validate date values
function isValidDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    !Number.isNaN(new Date(value).getTime())
  );
}

// Check optional text fields
function isOptionalString(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    typeof value === "string"
  );
}

// Validate optional time values
function isValidOptionalTime(value: unknown): boolean {
  if (value === undefined || value === null || value === "") {
    return true;
  }

  if (typeof value !== "string") {
    return false;
  }

  const time24Hour =
    /^(?:[01]\d|2[0-3]):[0-5]\d$/;

  const time12Hour =
    /^(?:0?[1-9]|1[0-2]):[0-5]\d\s?(?:AM|PM)$/i;

  return time24Hour.test(value) || time12Hour.test(value);
}

// GET /api/trips/:tripId/itinerary
export async function getItineraryController(
  req: Request,
  res: Response
) {
  try {
    const tripId = getParam(req.params.tripId);
    const userId = res.locals.userId as string;

    if (!tripId) {
      return res.status(400).json({ message: "Invalid trip ID." });
    }

    const itinerary = await getTripItinerary(userId, tripId);

    if (itinerary === null) {
      return res.status(404).json({
        message: "Trip not found.",
      });
    }

    return res.status(200).json({ itinerary });
  } catch (error) {
    console.error("Get itinerary error:", error);

    return res.status(500).json({
      message: "Failed to fetch itinerary.",
    });
  }
}

// POST /api/trips/:tripId/itinerary
export async function createItineraryController(
  req: Request,
  res: Response
) {
  try {
    const tripId = getParam(req.params.tripId);
    const userId = res.locals.userId as string;

    if (!tripId) {
      return res.status(400).json({ message: "Invalid trip ID." });
    }

    const body = (req.body ?? {}) as Record<string, unknown>;

    const { title, description, location, date, startTime, endTime } = body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !isValidDate(date)
    ) {
      return res.status(400).json({
        message: "A valid title and date are required.",
      });
    }

    if (
      !isOptionalString(description) ||
      !isOptionalString(location) ||
      !isValidOptionalTime(startTime) ||
      !isValidOptionalTime(endTime)
    ) {
      return res.status(400).json({
        message: "Optional itinerary fields must be strings or null.",
      });
    }

    const item = await createItineraryItem(userId, tripId, {
      title: title.trim(),
      description: description as string | null | undefined,
      location: location as string | null | undefined,
      date,
      startTime: startTime as string | null | undefined,
      endTime: endTime as string | null | undefined,
    });

    if (item === null) {
      return res.status(404).json({
        message: "Trip not found.",
      });
    }

    return res.status(201).json({
      message: "Itinerary item created successfully.",
      item,
    });
  } catch (error) {
    console.error("Create itinerary error:", error);

    return res.status(500).json({
      message: "Failed to create itinerary item.",
    });
  }
}

// PUT /api/trips/:tripId/itinerary/:itemId
export async function updateItineraryController(
  req: Request,
  res: Response
) {
  try {
    const tripId = getParam(req.params.tripId);
    const itemId = getParam(req.params.itemId);
    const userId = res.locals.userId as string;

    if (!tripId || !itemId) {
      return res.status(400).json({
        message: "Invalid trip ID or itinerary item ID.",
      });
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const input: UpdateItineraryInput = {};

    if ("title" in body) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return res.status(400).json({
          message: "Title must be a non-empty string.",
        });
      }

      input.title = body.title.trim();
    }

    const optionalFields = [
      "description",
      "location",
      "startTime",
      "endTime",
    ] as const;

    for (const field of optionalFields) {
      if (field in body) {
        const validValue =
            field === "startTime" || field === "endTime"
              ? isValidOptionalTime(body[field])
              : isOptionalString(body[field]);

          if (!validValue) {
          return res.status(400).json({
            message: `${field} must be a string or null.`,
          });
        }

        input[field] = body[field] as string | null;
      }
    }

    if ("date" in body) {
      if (!isValidDate(body.date)) {
        return res.status(400).json({
          message: "Please provide a valid date.",
        });
      }

      input.date = body.date;
    }

    if (Object.keys(input).length === 0) {
      return res.status(400).json({
        message: "Provide at least one field to update.",
      });
    }

    const item = await updateItineraryItem(
      userId,
      tripId,
      itemId,
      input
    );

    if (item === null) {
      return res.status(404).json({
        message: "Trip or itinerary item not found.",
      });
    }

    return res.status(200).json({
      message: "Itinerary item updated successfully.",
      item,
    });
  } catch (error) {
    console.error("Update itinerary error:", error);

    return res.status(500).json({
      message: "Failed to update itinerary item.",
    });
  }
}

// DELETE /api/trips/:tripId/itinerary/:itemId
export async function deleteItineraryController(
  req: Request,
  res: Response
) {
  try {
    const tripId = getParam(req.params.tripId);
    const itemId = getParam(req.params.itemId);
    const userId = res.locals.userId as string;

    if (!tripId || !itemId) {
      return res.status(400).json({
        message: "Invalid trip ID or itinerary item ID.",
      });
    }

    const deleted = await deleteItineraryItem(
      userId,
      tripId,
      itemId
    );

    if (!deleted) {
      return res.status(404).json({
        message: "Trip or itinerary item not found.",
      });
    }

    return res.status(200).json({
      message: "Itinerary item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete itinerary error:", error);

    return res.status(500).json({
      message: "Failed to delete itinerary item.",
    });
  }
}