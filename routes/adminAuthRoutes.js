// routes/adminAuthRoutes.js
import express from "express";
import { adminLogin } from "../controllers/adminAuthController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const router = express.Router();

/* =====================================================
   🔐 ADMIN AUTH ROUTES
   ===================================================== */

// 👨‍💻 Admin Login Route
router.post("/login", adminLogin);

// ✅ Example Protected Route (for testing admin access)
router.get("/check", verifyToken, verifyAdmin, (req, res) => {
  res.status(200).json({
    message: "Welcome, Admin!",
    user: req.user,
  });
});

export default router;
