import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";
import {
  listUsers,
  getUserById,
  deleteUser,
} from "../controllers/adminUserController.js";

const router = express.Router();

router.get("/users", verifyToken, verifyAdmin, listUsers);
router.get("/users/:id", verifyToken, verifyAdmin, getUserById);
router.delete("/users/:id", verifyToken, verifyAdmin, deleteUser);

export default router;

