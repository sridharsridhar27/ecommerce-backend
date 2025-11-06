import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/* =====================================================
   🔍 Search & Filter Products (New Feature)
   ===================================================== */
export const searchAndFilterProducts = async (req, res) => {
  try {
    const { search, minPrice, maxPrice } = req.query;

    const filters = {};

    // 🔤 Title search (case-insensitive)
    if (search) {
      filters.title = {
        contains: search,
        mode: "insensitive",
      };
    }

    // 💰 Price range filter
    if (minPrice || maxPrice) {
      filters.price = {};
      if (minPrice) filters.price.gte = parseFloat(minPrice);
      if (maxPrice) filters.price.lte = parseFloat(maxPrice);
    }

    const products = await prisma.product.findMany({
      where: filters,
      orderBy: { title: "asc" }, // alphabetically A → Z
      select: {
        id: true,
        title: true,
        price: true,
        images: true,
        stock: true,
      },
    });

    res.status(200).json(products);
  } catch (err) {
    console.error("❌ searchAndFilterProducts error:", err.message);
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

/* =====================================================
   🧾 Get Product by ID (Existing Feature)
   ===================================================== */
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        images: true,
        stock: true,
        subcategory: { select: { name: true } },
        rating: true,
        ratingCount: true,
      },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ message: "Server error" });
  }
};
