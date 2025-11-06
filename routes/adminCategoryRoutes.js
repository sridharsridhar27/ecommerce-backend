// routes/adminCategoryRoutes.js
import express from "express";
import multer from "multer";
import {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/adminCategoryController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const router = express.Router();
const upload = multer(); // 🧠 Memory storage for Cloudinary uploads

/* =====================================================
   🛠️ ADMIN CATEGORY ROUTES
   ===================================================== */

// 📃 Get all categories (Admin only)
router.get("/", verifyToken, verifyAdmin, listCategories);

// 🔍 Get single category by ID (Admin only)
router.get("/:id", verifyToken, verifyAdmin, getCategoryById);

// ➕ Create category (Admin only)
router.post("/", verifyToken, verifyAdmin, upload.single("image"), createCategory);

// ✏️ Update category (Admin only)
router.put("/:id", verifyToken, verifyAdmin, upload.single("image"), updateCategory);

// 🗑️ Delete category (Admin only)
router.delete("/:id", verifyToken, verifyAdmin, deleteCategory);

export default router;

