// src/routes/wishlistRoutes.js
import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import {
  addToWishlist,
  removeFromWishlist,
  getUserWishlist,
} from "../controllers/wishlistController.js";

const router = express.Router();

/* =====================================================
   💖 WISHLIST ROUTES (Protected)
   ===================================================== */
router.post("/", verifyToken, addToWishlist);          // ➕ Add product to wishlist
router.delete("/:productId", verifyToken, removeFromWishlist); // ❌ Remove from wishlist
router.get("/", verifyToken, getUserWishlist);         // 📋 Get user wishlist

export default router;
