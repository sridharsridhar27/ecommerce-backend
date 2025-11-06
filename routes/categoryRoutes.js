import express from "express";
import { getSubcategoriesByCategory } from "../controllers/categoryController.js";

const router = express.Router();
router.get("/:id/subcategories", getSubcategoriesByCategory);

export default router;
