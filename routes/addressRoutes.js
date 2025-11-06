import express from "express";
import { addAddress } from "../controllers/addressController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

/* =====================================================
   🏠 Address Routes
   ===================================================== */

// 🏠 Save new address (Protected)
router.post("/", verifyToken, addAddress);

export default router;
