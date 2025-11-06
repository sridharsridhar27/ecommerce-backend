// controllers/adminAuthController.js
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { generateTokens } from "../utils/jwt.js";

const prisma = new PrismaClient();

/* =====================================================
   🔐 ADMIN LOGIN
   ===================================================== */
export const adminLogin = async (req, res) => {
  try {
    // ✅ Validate input using Zod schema
    const loginSchema = z.object({
      email: z.string().email("Invalid email format"),
      password: z.string().min(6, "Password must be at least 6 characters"),
    });

    const { email, password } = loginSchema.parse(req.body);

    // 🔍 Find admin user in database
    const admin = await prisma.user.findUnique({ where: { email } });

    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Not an admin." });
    }

    // 🔑 Compare entered password with hashed password
    const isValid = await bcrypt.compare(password, admin.password);

    if (!isValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // 🎟 Generate JWT tokens using helper
    const { accessToken, refreshToken } = generateTokens(admin);

    // ✅ Send success response
    return res.status(200).json({
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        avatarUrl: admin.avatarUrl || null,
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error("❌ Admin Login Error:", error.message);
    return res.status(400).json({ message: error.message });
  }
};
