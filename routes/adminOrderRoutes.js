// routes/adminOrderRoutes.js
import express from "express";
import {
  listOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/adminOrderController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const router = express.Router();

/* =====================================================
   🧭 ADMIN ORDER ROUTES
   ===================================================== */
router.get("/", verifyToken, verifyAdmin, listOrders);
router.get("/:id", verifyToken, verifyAdmin, getOrderById);
router.put("/:id", verifyToken, verifyAdmin, updateOrderStatus);

export default router;
