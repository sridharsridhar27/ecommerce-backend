// routes/adminProductRoutes.js
import express from "express";
import multer from "multer";
import {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/adminProductController.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const router = express.Router();

/* =====================================================
   ⚙️ MULTER CONFIGURATION (Memory Storage for Cloudinary)
   ===================================================== */
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max per image
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed!"), false);
  },
});

/* =====================================================
   🛠️ ADMIN PRODUCT ROUTES
   ===================================================== */

// 📃 Get all products (Admin only)
router.get("/", verifyToken, verifyAdmin, listProducts);

// 🔍 Get single product by ID (Admin only)
router.get("/:id", verifyToken, verifyAdmin, getProductById);

// ➕ Create product (Admin only, up to 3 images)
router.post(
  "/",
  verifyToken,
  verifyAdmin,
  upload.array("images", 3), // must match frontend FormData key
  createProduct
);

// ✏️ Update product (Admin only, supports new image uploads)
router.put(
  "/:id",
  verifyToken,
  verifyAdmin,
  upload.array("images", 3),
  updateProduct
);

// 🗑️ Delete product (Admin only)
router.delete("/:id", verifyToken, verifyAdmin, deleteProduct);

/* =====================================================
   🚫 MULTER ERROR HANDLING (Optional Safety Middleware)
   ===================================================== */
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.error("❌ Multer error:", err.message);
    return res.status(400).json({ message: err.message });
  }

  if (err) {
    console.error("❌ Upload error:", err.message);
    return res.status(400).json({ message: err.message });
  }

  next();
});

export default router;

