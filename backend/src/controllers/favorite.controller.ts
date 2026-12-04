import type { Request, Response } from "express";

import {
  getUserFavorites,
  addUserFavorite,
  removeUserFavorite,
} from "../services/favorite.service.js";

// GET /api/favorites
export async function getFavorites(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const favorites = await getUserFavorites(userId);

    return res.status(200).json({
      success: true,
      count: favorites.length,
      data: favorites.map((favorite) => favorite.destination),
    });
  } catch (error) {
    console.error("Get favorites error:", error);

    return res.status(500).json({
      message: "Unable to fetch favorites.",
    });
  }
}

// POST /api/favorites/:destinationId
export async function addFavorite(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const destinationParam = req.params.destinationId;

    const destinationId = Array.isArray(destinationParam)
      ? destinationParam[0]
      : destinationParam;

    if (!destinationId) {
      return res.status(400).json({
        message: "Destination ID is required.",
      });
    }

    const favorite = await addUserFavorite(
      userId,
      destinationId
    );

    if (!favorite) {
      return res.status(404).json({
        message: "Destination not found.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Destination added to favorites.",
      data: favorite.destination,
    });
  } catch (error) {
    console.error("Add favorite error:", error);

    return res.status(500).json({
      message: "Unable to add favorite.",
    });
  }
}

// DELETE /api/favorites/:destinationId
export async function removeFavorite(
  req: Request,
  res: Response
) {
  try {
    const userId = res.locals.userId as string;

    const destinationParam = req.params.destinationId;

    const destinationId = Array.isArray(destinationParam)
      ? destinationParam[0]
      : destinationParam;

    if (!destinationId) {
      return res.status(400).json({
        message: "Destination ID is required.",
      });
    }

    await removeUserFavorite(userId, destinationId);

    return res.status(200).json({
      success: true,
      message: "Favorite removed if it existed.",
    });
  } catch (error) {
    console.error("Remove favorite error:", error);

    return res.status(500).json({
      message: "Unable to remove favorite.",
    });
  }
}