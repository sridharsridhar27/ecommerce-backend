// controllers/adminCategoryController.js
import { PrismaClient } from "@prisma/client";
import cloudinary from "../utils/cloudinary.js";

const prisma = new PrismaClient();

/* =====================================================
   ➕ CREATE CATEGORY (Admin)
   ===================================================== */
export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    let imageUrl = req.body.imageUrl || null;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    // 🖼 Upload file to Cloudinary (if provided)
    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "categories", transformation: [{ quality: "auto" }] },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(req.file.buffer);
      });

      imageUrl = uploadResult.secure_url;
    }

    // 💾 Save category in DB
    const category = await prisma.category.create({
      data: { name, imageUrl },
    });

    console.log("✅ [ADMIN] Category created:", category.name);
    return res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (err) {
    console.error("❌ [ADMIN] createCategory error:", err);
    return res.status(500).json({ message: "Server error creating category" });
  }
};

/* =====================================================
   ✏ UPDATE CATEGORY (Admin)
   ===================================================== */
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    let imageUrl = req.body.imageUrl;

    // 🖼 Upload new image if provided
    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "categories", transformation: [{ quality: "auto" }] },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(req.file.buffer);
      });

      imageUrl = uploadResult.secure_url;
    }

    // 🧾 Update category
    const updated = await prisma.category.update({
      where: { id },
      data: {
        ...(name ? { name } : {}),
        ...(imageUrl ? { imageUrl } : {}),
      },
    });

    console.log("✏ [ADMIN] Category updated:", updated.name);
    return res.status(200).json({
      message: "Category updated successfully",
      category: updated,
    });
  } catch (err) {
    console.error("❌ [ADMIN] updateCategory error:", err);
    return res.status(500).json({ message: "Server error updating category" });
  }
};

/* =====================================================
   🗑 DELETE CATEGORY (Admin)
   ===================================================== */
// controllers/adminCategoryController.js
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    // Check for dependent subcategories
    const subcount = await prisma.subcategory.count({ where: { categoryId: id } });

    if (subcount > 0) {
      return res.status(400).json({
        message: `Cannot delete category "${category.name}". There ${
          subcount === 1 ? "is 1 subcategory" : `are ${subcount} subcategories`
        } linked to it. Please delete them first.`,
      });
    }

    // Safe delete
    await prisma.category.delete({ where: { id } });

    console.log("🗑 [ADMIN] Category deleted:", id);
    return res.status(200).json({ message: "Category deleted successfully" });
  } catch (err) {
    console.error("❌ [ADMIN] deleteCategory error:", err);
    return res.status(500).json({ message: "Server error deleting category" });
  }
};


/* =====================================================
   📃 GET ALL CATEGORIES (Admin)
   ===================================================== */
export const listCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        imageUrl: true,
        createdAt: true,
      },
    });

    console.log(`📦 [ADMIN] Fetched ${categories.length} categories`);
    return res.status(200).json({ categories });
  } catch (err) {
    console.error("❌ [ADMIN] listCategories error:", err);
    return res.status(500).json({ message: "Server error fetching categories" });
  }
};

/* =====================================================
   🔍 GET SINGLE CATEGORY BY ID (Admin)
   ===================================================== */
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id },
      include: { subcategories: true },
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    console.log("🔍 [ADMIN] Category fetched:", category.name);
    return res.status(200).json({ category });
  } catch (err) {
    console.error("❌ [ADMIN] getCategoryById error:", err);
    return res.status(500).json({ message: "Server error fetching category" });
  }
};

