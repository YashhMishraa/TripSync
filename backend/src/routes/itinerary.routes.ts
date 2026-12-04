import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  getItineraryController,
  createItineraryController,
  updateItineraryController,
  deleteItineraryController,
} from "../controllers/itinerary.controller.js";

const router = Router();

// Fetch all itinerary items of a trip
router.get(
  "/:tripId/itinerary",
  authenticate,
  getItineraryController
);

// Add an itinerary item
router.post(
  "/:tripId/itinerary",
  authenticate,
  createItineraryController
);

// Update an itinerary item
router.put(
  "/:tripId/itinerary/:itemId",
  authenticate,
  updateItineraryController
);

// Delete an itinerary item
router.delete(
  "/:tripId/itinerary/:itemId",
  authenticate,
  deleteItineraryController
);

export default router;