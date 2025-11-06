// routes/adminSubcategoryRoutes.js
import express from "express";
import multer from "multer";
import {
  listSubcategories,
  getSubcategoryById,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
} from "../controllers/adminSubcategoryController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const router = express.Router();
const upload = multer(); // 🧠 Memory storage for Cloudinary uploads

/* =====================================================
   🛠️ ADMIN SUBCATEGORY ROUTES
   ===================================================== */

// 📃 Get all subcategories (Admin only)
router.get("/", verifyToken, verifyAdmin, listSubcategories);

// 🔍 Get single subcategory by ID (Admin only)
router.get("/:id", verifyToken, verifyAdmin, getSubcategoryById);

// ➕ Create subcategory (Admin only)
router.post("/", verifyToken, verifyAdmin, upload.single("image"), createSubcategory);

// ✏️ Update subcategory (Admin only)
router.put("/:id", verifyToken, verifyAdmin, upload.single("image"), updateSubcategory);

// 🗑️ Delete subcategory (Admin only)
router.delete("/:id", verifyToken, verifyAdmin, deleteSubcategory);

export default router;

