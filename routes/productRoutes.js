import express from "express";
import {
  getProductById,
  searchAndFilterProducts,
} from "../controllers/productController.js";

const router = express.Router();

// 🔍 Search + Filter Products (new route)
router.get("/search", searchAndFilterProducts);

// 🧾 Get Product by ID (existing route)
router.get("/:id", getProductById);

export default router;
