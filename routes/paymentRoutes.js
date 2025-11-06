import express from "express";
import { createPaymentIntent } from "../controllers/paymentController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

/* =====================================================
   💳 Stripe Payment Routes
   ===================================================== */

/**
 * ✅ Create Stripe PaymentIntent
 * Protected route — requires JWT token
 */
router.post(
  "/create-intent",
  verifyToken,
  (req, res, next) => {
    console.log("==============================================");
    console.log("💳 [PAYMENT ROUTE HIT]");
    console.log("➡ URL:", req.originalUrl);
    console.log("🔑 Authorization:", req.headers["authorization"] ? "✅ present" : "❌ missing");
    console.log("🧾 Body:", req.body);
    console.log("==============================================");
    next(); // Pass to controller
  },
  createPaymentIntent
);

export default router;



