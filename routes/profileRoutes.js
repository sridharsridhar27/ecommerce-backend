// routes/profileRoutes.js
import express from "express";
import {
  getProfile,
  updateProfile,
  getUserOrders,
  logoutUser,
} from "../controllers/profileController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

/* =====================================================
   🔒 Protected Profile Routes
===================================================== */

// 👤 Get logged-in user profile
router.get("/", verifyToken, getProfile);

// ✏ Update user profile (name, phone only)
router.put("/", verifyToken, updateProfile);

// 🧾 Get user's order history
router.get("/orders", verifyToken, getUserOrders);

// 🚪 Logout user
router.post("/logout", verifyToken, logoutUser);

export default router;
