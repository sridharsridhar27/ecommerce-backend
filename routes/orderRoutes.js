import express from "express";
import { createOrder, getOrderById } from "../controllers/orderController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

/* =====================================================
   🧾 Order Routes
   ===================================================== */

/**
 * 🛒 Create a new order (COD + Stripe)
 * Protected route — requires JWT token
 */
router.post(
  "/create",
  verifyToken,
  (req, res, next) => {
    console.log("==============================================");
    console.log("📦 [ORDER ROUTE HIT]");
    console.log("➡ URL:", req.originalUrl);
    console.log("🔑 Authorization:", req.headers["authorization"] ? "✅ present" : "❌ missing");
    console.log("🧾 Body:", req.body);
    console.log("==============================================");
    next(); // Pass control to createOrder controller
  },
  createOrder
);

/**
 * 📦 Get order details by ID (for confirmation screen)
 * Protected route — requires JWT token
 */
router.get(
  "/:id",
  verifyToken,
  (req, res, next) => {
    console.log("==============================================");
    console.log("📦 [GET ORDER ROUTE HIT]");
    console.log("➡ URL:", req.originalUrl);
    console.log("🆔 Order ID:", req.params.id);
    console.log("==============================================");
    next();
  },
  getOrderById
);

export default router;


