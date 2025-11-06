// src/controllers/wishlistController.js
import { PrismaClient } from "@prisma/client";
import { verifyToken } from "../middleware/authMiddleware.js";

const prisma = new PrismaClient();

/* =====================================================
   💖 Add to Wishlist
   ===================================================== */
export const addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "Product ID is required" });
    }

    const existing = await prisma.wishlist.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (existing) {
      return res.status(200).json({ message: "Already in wishlist" });
    }

    const wishlistItem = await prisma.wishlist.create({
      data: { userId, productId },
    });

    res.status(201).json(wishlistItem);
  } catch (error) {
    console.error("❌ Error adding to wishlist:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   ❌ Remove from Wishlist
   ===================================================== */
export const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    await prisma.wishlist.delete({
      where: { userId_productId: { userId, productId } },
    });

    res.json({ message: "Removed from wishlist" });
  } catch (error) {
    console.error("❌ Error removing wishlist item:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   📋 Get User Wishlist
   ===================================================== */
export const getUserWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    const wishlist = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            images: true,
            description: true,
            stock: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(wishlist.map((item) => item.product));
  } catch (error) {
    console.error("❌ Error fetching wishlist:", error);
    res.status(500).json({ message: "Server error" });
  }
};
