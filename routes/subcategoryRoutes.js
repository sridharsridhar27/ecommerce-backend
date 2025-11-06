import express from "express";
import { getProductsBySubcategory } from "../controllers/subcategoryController.js";

const router = express.Router();
router.get("/:id/products", getProductsBySubcategory);

export default router;
