import { Router } from "express";

import {
  getFavorites,
  addFavorite,
  removeFavorite,
} from "../controllers/favorite.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// All favorites routes require authentication
router.get("/", authenticate, getFavorites);

router.post("/:destinationId", authenticate, addFavorite);

router.delete("/:destinationId", authenticate, removeFavorite);

export default router;