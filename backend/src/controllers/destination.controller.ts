import type { Request, Response } from "express";
import {
  getAllDestinations,
  getDestinationBySlug,
} from "../services/destination.service.js";

export async function getDestinations(
  req: Request,
  res: Response
) {
  try {
    const filters = {
      search: typeof req.query.search === "string"
        ? req.query.search.trim()
        : undefined,

      country: typeof req.query.country === "string"
        ? req.query.country
        : undefined,

      category: typeof req.query.category === "string"
        ? req.query.category
        : undefined,

      minBudget: req.query.minBudget !== undefined
        ? Number(req.query.minBudget)
        : undefined,

      maxBudget: req.query.maxBudget !== undefined
        ? Number(req.query.maxBudget)
        : undefined,

      minRating: req.query.minRating !== undefined
        ? Number(req.query.minRating)
        : undefined,
    };

    if (
      [filters.minBudget, filters.maxBudget, filters.minRating].some(
        (value) => value !== undefined && !Number.isFinite(value)
      )
    ) {
      return res.status(400).json({
        message: "Invalid numeric filter.",
      });
    }

    const destinations = await getAllDestinations(filters);

    return res.status(200).json({
      success: true,
      count: destinations.length,
      data: destinations,
    });
  } catch (error) {
    console.error("Get destinations error:", error);

    return res.status(500).json({
      message: "Unable to fetch destinations.",
    });
  }
}

export async function getDestination(
  req: Request,
  res: Response
) {
  try {
const slugParam = req.params.slug;

const slug = Array.isArray(slugParam)
  ? slugParam[0]
  : slugParam;

if (!slug) {
  return res.status(400).json({
    message: "Invalid destination slug.",
  });
}

const destination = await getDestinationBySlug(slug);

    if (!destination) {
      return res.status(404).json({
        message: "Destination not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: destination,
    });
  } catch (error) {
    console.error("Get destination error:", error);

    return res.status(500).json({
      message: "Unable to fetch destination.",
    });
  }
}