// routes/userRoutes.js
import express from "express";
import multer from "multer";
import { verifyToken } from "../middleware/authMiddleware.js";
import {
  getProfile,
  updateProfile,
  updateAvatar,
  removeAvatar,
} from "../controllers/userController.js";

const router = express.Router();

/* =====================================================
   🧠 MULTER MEMORY STORAGE (for Cloudinary)
   ===================================================== */
const storage = multer.memoryStorage();
const upload = multer({ storage });

/* =====================================================
   👤 USER ROUTES
   ===================================================== */

// ✅ Get logged-in user's profile
router.get("/profile", verifyToken, getProfile);

// ✅ Update user profile details (name, phone)
router.put("/profile", verifyToken, updateProfile);

// ✅ Update profile avatar (Cloudinary upload)
// ⚙ Supports both PUT (for API tools) and POST (for React Native Android)
router.put(
  "/profile/avatar",
  verifyToken,
  upload.single("avatar"),
  updateAvatar
);

router.post(
  "/profile/avatar",
  verifyToken,
  upload.single("avatar"),
  updateAvatar
);

// ❌ Remove avatar
router.delete("/profile/avatar", verifyToken, removeAvatar);

export default router;


