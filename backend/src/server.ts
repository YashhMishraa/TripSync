import "dotenv/config";

import express, { type ErrorRequestHandler } from "express";
import cors from "cors";

import { prisma } from "./config/database.js";

import authRoutes from "./routes/auth.routes.js";
import destinationRoutes from "./routes/destination.routes.js";
import favoriteRoutes from "./routes/favorite.routes.js";
import tripRoutes from "./routes/trip.routes.js";
import itineraryRoutes from "./routes/itinerary.routes.js";

const app = express();

const PORT = Number(process.env.PORT) || 5000;

// CORS configuration
const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({
  origin: FRONTEND_URL,
}));

// Parse incoming JSON requests
app.use(express.json({
  limit: "1mb",
}));

// API Routes
app.use("/api/trips", tripRoutes);
app.use("/api/trips", itineraryRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/auth", authRoutes);

// Main health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TripSync Backend is running!",
  });
});

// Database health check
app.get("/api/health/db", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      success: true,
      message: "PostgreSQL connected successfully!",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    return res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

// Handle unknown API routes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// Global error handler
const globalErrorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  next
) => {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
      ? error.status
      : 500;

  console.error("Global server error:", error);

  if (error instanceof SyntaxError && statusCode === 400) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
    return;
  }

  res.status(statusCode >= 400 && statusCode < 500 ? statusCode : 500)
    .json({
      success: false,
      message:
        statusCode >= 400 && statusCode < 500 && error instanceof Error
          ? error.message
          : "Internal server error.",
    });
};

// Register error handler last
app.use(globalErrorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`TripSync Backend running on port ${PORT}`);
});