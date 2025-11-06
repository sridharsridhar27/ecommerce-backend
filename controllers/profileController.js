// controllers/profileController.js
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

/* =====================================================
   👤 Get Logged-in User Profile
===================================================== */
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id; // ✅ Comes from auth middleware

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("❌ getProfile error:", err.message);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone } = req.body;

    // ✅ Update user profile fields dynamically
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(phone && { phone }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        updatedAt: true,
      },
    });

    // ✅ Send response
    res.json({
      message: "Profile updated successfully",
      user: updated,
    });
  } catch (err) {
    console.error("❌ updateProfile error:", err.message);
    res.status(500).json({ message: "Failed to update profile" });
  }
};




/* =====================================================
   🧾 Get User Order History
===================================================== */
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        totalAmount: true,
        paymentMethod: true,
        status: true,
        trackingId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json(orders);
  } catch (err) {
    console.error("❌ getUserOrders error:", err.message);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};

/* =====================================================
   🚪 Logout (Optional)
===================================================== */
export const logoutUser = async (req, res) => {
  try {
    // Client clears token; backend can invalidate if token store exists.
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("❌ logout error:", err.message);
    res.status(500).json({ message: "Logout failed" });
  }
};
