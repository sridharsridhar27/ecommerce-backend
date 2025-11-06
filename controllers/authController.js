// controllers/authController.js
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { generateTokens } from "../utils/jwt.js";
import jwt from "jsonwebtoken";
import cloudinary from "../utils/cloudinary.js";

const prisma = new PrismaClient();

/* =====================================================
   🧾 ZOD VALIDATION SCHEMA (REGISTER)
   ===================================================== */
const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  // @ts-ignore – Zod .email() shows false deprecation warning in v3.23+
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // ✅ Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 🔍 Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // 🔒 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 👤 Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "user",
      },
    });

    // 🔑 Generate JWT tokens
    const tokens = generateTokens(user);

    // ✅ Send response
    return res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      ...tokens,
    });
  } catch (error) {
    console.error("❌ REGISTER ERROR:", error.message);
    return res.status(500).json({ message: "Server error during registration" });
  }
};


/* =====================================================
   🔐 USER LOGIN
   ===================================================== */
export const login = async (req, res) => {
  try {
    // 🧾 Validate request body
    const loginSchema = z.object({
      email: z.string().email("Invalid email format"),
      password: z.string().min(6, "Password must be at least 6 characters"),
    });

    const { email, password } = loginSchema.parse(req.body);

    // 🔍 Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // 🔑 Compare password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // 🎟 Generate tokens
    const { accessToken, refreshToken } = generateTokens(user);

    // ✅ Return user info + tokens
    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl || null,
        phone: user.phone || null,
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    return res.status(400).json({
      message: error.message || "An error occurred during login",
    });
  }
};
