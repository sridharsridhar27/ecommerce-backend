// routes/adminAnalyticsRoutes.js
import express from "express";
import {
  getSummary,
  getSalesByDay,
  getTopProducts,
} from "../controllers/adminAnalyticsController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const router = express.Router();

// 🔒 Admin-only routes
router.get("/summary", verifyToken, verifyAdmin, getSummary);
router.get("/sales-by-day", verifyToken, verifyAdmin, getSalesByDay);
router.get("/top-products", verifyToken, verifyAdmin, getTopProducts);

export default router;
