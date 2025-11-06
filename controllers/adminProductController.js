// controllers/adminProductController.js
import { PrismaClient } from "@prisma/client";
import cloudinary from "../utils/cloudinary.js";

const prisma = new PrismaClient();

/* =====================================================
   ➕ CREATE PRODUCT (Admin)
   ===================================================== */
export const createProduct = async (req, res) => {
  try {
    const { title, price, stock, categoryId, subcategoryId, description } = req.body;
    let imageUrls = [];

    // ✅ Validate required fields
    if (!title || !price || !categoryId || !subcategoryId) {
      return res.status(400).json({
        message: "Title, price, categoryId, and subcategoryId are required.",
      });
    }

    // ✅ Verify category & subcategory existence
    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    const subcategory = await prisma.subcategory.findUnique({ where: { id: subcategoryId } });

    if (!category || !subcategory) {
      return res.status(404).json({ message: "Invalid category or subcategory." });
    }

    // 🖼 Upload images to Cloudinary (max 3, safe handling)
    if (req.files && req.files.length > 0) {
      if (req.files.length > 3) {
        return res.status(400).json({ message: "You can upload up to 3 images only." });
      }

      const uploadPromises = req.files.map(
        (file) =>
          new Promise((resolve, reject) => {
            try {
              const stream = cloudinary.uploader.upload_stream(
                { folder: "products", transformation: [{ quality: "auto" }] },
                (err, result) => {
                  if (err) reject(err);
                  else resolve(result.secure_url);
                }
              );
              stream.end(file.buffer);
            } catch (err) {
              reject(err);
            }
          })
      );

      imageUrls = await Promise.all(uploadPromises);
    } else {
      imageUrls = []; // ensure defined
    }

    // 💾 Save product in database
    const product = await prisma.product.create({
      data: {
        title,
        description: description || "",
        price: parseFloat(price),
        stock: parseInt(stock) || 0,
        categoryId,
        subcategoryId,
        images: imageUrls,
      },
    });

    console.log(`✅ [ADMIN] Product created: ${product.title}`);
    return res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (err) {
    console.error("❌ [ADMIN] createProduct error:", err);
    return res.status(500).json({ message: "Server error creating product" });
  }
};

/* =====================================================
   ✏ UPDATE PRODUCT (Admin)
   ===================================================== */
// controllers/adminProductController.js

export const updateProduct = async (req, res) => {
  try {
    const { title, price, stock, categoryId, subcategoryId, description } = req.body;

    /* =====================================================
       🧠 Parse existing images safely
       ===================================================== */
    let parsedImages;
    try {
      if (typeof req.body.images === "string") {
        parsedImages = JSON.parse(req.body.images);
      } else {
        parsedImages = req.body.images;
      }

      if (!Array.isArray(parsedImages)) parsedImages = [];
    } catch (err) {
      console.error("⚠ Failed to parse images JSON:", err.message);
      parsedImages = [];
    }

    /* =====================================================
       🖼 Upload new images to Cloudinary (if any)
       ===================================================== */
    const uploadedImages = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const uploaded = await uploadToCloudinary(file); // use your existing helper
          uploadedImages.push(uploaded.secure_url);
        } catch (uploadErr) {
          console.error("⚠ Cloudinary upload failed:", uploadErr.message);
        }
      }
    }

    /* =====================================================
       🖼 Combine old + new images (limit 3)
       ===================================================== */
    const allImages = [...parsedImages, ...uploadedImages].slice(0, 3);

    /* =====================================================
       💾 Update Product in Database
       ===================================================== */
    const updatedProduct = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        title,
        price: parseFloat(price),
        stock: parseInt(stock, 10),
        categoryId,
        subcategoryId,
        description,
        images: allImages,
      },
    });

    console.log(`✅ [ADMIN] Product updated: ${updatedProduct.title}`);
    return res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("❌ [ADMIN] updateProduct error:", error);
    return res.status(500).json({ message: "Server error updating product" });
  }
};


/* =====================================================
   🗑 DELETE PRODUCT (Admin)
   ===================================================== */
/* =====================================================
   🗑️  Delete Product (Handles FK Constraints Safely)
===================================================== */
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // 💥 Delete all related order items first (fixes FK constraint)
    await prisma.orderItem.deleteMany({
      where: { productId: id },
    });

    // ✅ Then delete the product itself
    await prisma.product.delete({
      where: { id },
    });

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("❌ deleteProduct error:", err);
    res.status(500).json({ message: "Server error deleting product" });
  }
};

/* =====================================================
   📃 GET ALL PRODUCTS (Admin)
   ===================================================== */
export const listProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        subcategory: {
          select: {
            id: true,
            name: true,
            category: { select: { id: true, name: true } },
          },
        },
      },
    });

    // 🧩 Map safely to avoid null relational breaks
    const mapped = products.map((p) => {
      const category = p.subcategory?.category
        ? { id: p.subcategory.category.id, name: p.subcategory.category.name }
        : null;
      const subcategory = p.subcategory
        ? { id: p.subcategory.id, name: p.subcategory.name }
        : null;
      return { ...p, category, subcategory };
    });

    console.log(`📦 [ADMIN] Fetched ${mapped.length} products`);
    return res.status(200).json({ products: mapped });
  } catch (err) {
    console.error("❌ [ADMIN] listProducts error:", err.message);
    return res.status(500).json({ message: "Server error fetching products" });
  }
};

/* =====================================================
   🔍 GET SINGLE PRODUCT BY ID (Admin)
   ===================================================== */
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        subcategory: {
          select: {
            id: true,
            name: true,
            category: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const category = product.subcategory?.category
      ? { id: product.subcategory.category.id, name: product.subcategory.category.name }
      : null;
    const subcategory = product.subcategory
      ? { id: product.subcategory.id, name: product.subcategory.name }
      : null;

    const mapped = { ...product, category, subcategory };

    console.log(`🔍 [ADMIN] Product fetched: ${mapped.title || mapped.id}`);
    return res.status(200).json({ product: mapped });
  } catch (err) {
    console.error("❌ [ADMIN] getProductById error:", err.message);
    return res.status(500).json({ message: "Server error fetching product" });
  }
};
