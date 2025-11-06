// controllers/adminSubcategoryController.js
import { PrismaClient } from "@prisma/client";
import cloudinary from "../utils/cloudinary.js";

const prisma = new PrismaClient();

/* =====================================================
   ➕ CREATE SUBCATEGORY (Admin)
   ===================================================== */
export const createSubcategory = async (req, res) => {
  try {
    const { name, categoryId } = req.body;
    let imageUrl = req.body.imageUrl || null;

    if (!name || !categoryId) {
      return res.status(400).json({ message: "Name and categoryId are required" });
    }

    // ✅ Verify category existence
    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    // 🖼 Upload to Cloudinary (if image provided)
    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "subcategories", transformation: [{ quality: "auto" }] },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(req.file.buffer);
      });

      imageUrl = uploadResult.secure_url;
    }

    // 💾 Create subcategory in database
    const subcategory = await prisma.subcategory.create({
      data: { name, imageUrl, categoryId },
    });

    console.log("✅ [ADMIN] Subcategory created:", subcategory.name);
    return res.status(201).json({
      message: "Subcategory created successfully",
      subcategory,
    });
  } catch (err) {
    console.error("❌ [ADMIN] createSubcategory error:", err);
    return res.status(500).json({ message: "Server error creating subcategory" });
  }
};

/* =====================================================
   ✏ UPDATE SUBCATEGORY (Admin)
   ===================================================== */
export const updateSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, categoryId } = req.body;
    let imageUrl = req.body.imageUrl;

    // 🖼 Upload new image (if provided)
    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "subcategories", transformation: [{ quality: "auto" }] },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(req.file.buffer);
      });

      imageUrl = uploadResult.secure_url;
    }

    // ✅ Verify category existence if categoryId is changed
    if (categoryId) {
      const category = await prisma.category.findUnique({ where: { id: categoryId } });
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
    }

    // 💾 Update subcategory
    const updated = await prisma.subcategory.update({
      where: { id },
      data: {
        ...(name ? { name } : {}),
        ...(imageUrl ? { imageUrl } : {}),
        ...(categoryId ? { categoryId } : {}),
      },
    });

    console.log("✏ [ADMIN] Subcategory updated:", updated.name);
    return res.status(200).json({
      message: "Subcategory updated successfully",
      subcategory: updated,
    });
  } catch (err) {
    console.error("❌ [ADMIN] updateSubcategory error:", err);
    return res.status(500).json({ message: "Server error updating subcategory" });
  }
};

// controllers/adminSubcategoryController.js
export const deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Step 1: Check if subcategory exists
    const subcategory = await prisma.subcategory.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!subcategory) {
      return res.status(404).json({ message: "Subcategory not found" });
    }

    // ✅ Step 2: Check if products are linked
    const productCount = await prisma.product.count({
      where: { subcategoryId: id },
    });

    if (productCount > 0) {
      return res.status(400).json({
        message: `Cannot delete subcategory "${subcategory.name}". There ${
          productCount === 1 ? "is 1 product" : `are ${productCount} products`
        } linked to it. Please delete those products first.`,
      });
    }

    // ✅ Step 3: Safe delete
    await prisma.subcategory.delete({ where: { id } });

    console.log("🗑 [ADMIN] Subcategory deleted:", subcategory.name);
    return res.status(200).json({ message: "Subcategory deleted successfully" });
  } catch (err) {
    console.error("❌ [ADMIN] deleteSubcategory error:", err);
    return res.status(500).json({ message: "Server error deleting subcategory" });
  }
};


/* =====================================================
   📃 GET ALL SUBCATEGORIES (Admin)
   ===================================================== */
export const listSubcategories = async (req, res) => {
  try {
    const { categoryId } = req.query; // ✅ optional filter

    // Apply filter only if categoryId is provided
    const whereCondition = categoryId ? { categoryId } : {};

    const subcategories = await prisma.subcategory.findMany({
      where: whereCondition,
      orderBy: { createdAt: "desc" },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    console.log(`📦 [ADMIN] Fetched ${subcategories.length} subcategories`);

    return res.status(200).json({ subcategories });
  } catch (err) {
    console.error("❌ [ADMIN] listSubcategories error:", err);
    return res.status(500).json({
      message: "Server error fetching subcategories",
      error: err.message,
    });
  }
};


/* =====================================================
   🔍 GET SINGLE SUBCATEGORY BY ID (Admin)
   ===================================================== */
export const getSubcategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Fetch subcategory with its parent category
    const subcategory = await prisma.subcategory.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // 🚫 Not found case
    if (!subcategory) {
      return res.status(404).json({ message: "Subcategory not found" });
    }

    console.log(`🔍 [ADMIN] Subcategory fetched: ${subcategory.name}`);
    return res.status(200).json({ subcategory });
  } catch (err) {
    console.error("❌ [ADMIN] getSubcategoryById error:", err);
    return res.status(500).json({
      message: "Server error fetching subcategory",
      error: err.message,
    });
  }
};
