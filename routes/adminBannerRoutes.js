// routes/adminBannerRoutes.js
import express from "express";
import { upload } from "../middleware/uploadMiddleware.js";
import {
  createBanner,
  listBanners,
  getBannerById,
  updateBanner,
  deleteBanner,
} from "../controllers/adminBannerController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const router = express.Router();

/* =====================================================
   🧠 ADMIN-ONLY BANNER ROUTES
===================================================== */

// 📜 List all banners
router.get("/", verifyToken, verifyAdmin, listBanners);

// 🔎 Get single banner by ID
router.get("/:id", verifyToken, verifyAdmin, getBannerById);

// ➕ Create new banner (accepts file field "image" or imageUrl in body)
router.post(
  "/",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  createBanner
);

// ✏ Update existing banner (accepts file "image" or imageUrl)
router.put(
  "/:id",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  updateBanner
);

// 🗑 Delete banner
router.delete("/:id", verifyToken, verifyAdmin, deleteBanner);

export default router;
