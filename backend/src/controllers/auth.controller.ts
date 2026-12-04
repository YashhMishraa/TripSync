import { Request, Response } from "express";
import {
  registerUser,
  loginUser
} from "../services/auth.service.js";
import { prisma } from "../config/database.js";


export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const user = await registerUser({
      name,
      email: String(email).trim().toLowerCase(),
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user,
    });

  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";

    if (message === "Email is already registered") {
      return res.status(409).json({
        success: false,
        message,
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during registration",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const result = await loginUser(
      String(email).trim().toLowerCase(),
      password
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      ...result,
    });

  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "Invalid email or password") {
      return res.status(401).json({
        success: false,
        message,
      });
    }

    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during login",
    });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.userId as string;

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user profile",
    });
  }
};

export const updateMe = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.userId as string;

    const { name } = req.body as {
      name?: unknown;
    };

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 60
    ) {
      return res.status(400).json({
        success: false,
        message: "Name must contain between 2 and 60 characters.",
      });
    }

    const user = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        name: name.trim(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user,
    });

  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};