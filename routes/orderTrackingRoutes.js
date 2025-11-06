import express from "express";
import {
  getOrderWithTracking,
  updateOrderStatus,
} from "../controllers/orderTrackingController.js";

const router = express.Router();

/* =====================================================
   🚚 Order Tracking Routes
===================================================== */

// 📦 Fetch specific order with its tracking logs
router.get("/:id", getOrderWithTracking);

// ⚙️ Update order status (Admin only)
router.put("/:id/status", updateOrderStatus);

export default router;
