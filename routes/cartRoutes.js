import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} from "../controllers/cartController.js";

const router = express.Router();

// ✅ All cart routes are protected by JWT middleware
router.use(verifyToken);

// 🛒 GET: Get user's cart
router.get("/", getCart);

// ➕ POST: Add product to cart
router.post("/add", addToCart);

// 📝 PUT: Update quantity for a specific cart item
router.put("/update/:itemId", updateCartItem);

// ❌ DELETE: Remove product from cart
router.delete("/remove/:itemId", removeCartItem);

export default router;
