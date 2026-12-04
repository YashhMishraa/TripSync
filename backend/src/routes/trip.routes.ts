import { Router } from "express";

import {
  createTripController,
  getTripsController,
  getTripController,
  updateTripController,
  deleteTripController,
} from "../controllers/trip.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// All trip routes require JWT authentication

// Create a new trip
router.post("/", authenticate, createTripController);

// Get all trips belonging to logged-in user
router.get("/", authenticate, getTripsController);

// Get a specific trip
router.get("/:id", authenticate, getTripController);

// Update a trip
router.put("/:id", authenticate, updateTripController);

// Delete a trip
router.delete("/:id", authenticate, deleteTripController);

export default router;