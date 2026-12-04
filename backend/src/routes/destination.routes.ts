import { Router } from "express";
import {
  getDestinations,
  getDestination,
} from "../controllers/destination.controller.js";

const router = Router();

router.get("/", getDestinations);
router.get("/:slug", getDestination);

export default router;