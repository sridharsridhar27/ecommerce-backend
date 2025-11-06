import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/* =====================================================
   🧩 Get Products by Subcategory (Search + Price Filter + Sort)
===================================================== */
export const getProductsBySubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      page = 1,
      limit = 10,
      search = "",
      minPrice,
      maxPrice,
      sort = "asc", // asc → Low→High, desc → High→Low
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    /* =====================================================
       🧠 Dynamic Filter Construction
    ===================================================== */
    const filters = {
      subcategoryId: id,
    };

    // 🔍 Search by title
    if (search?.trim()) {
      filters.title = { contains: search.trim(), mode: "insensitive" };
    }

    // 💰 Price range
    if (minPrice || maxPrice) {
      filters.price = {};
      if (minPrice) filters.price.gte = parseFloat(minPrice);
      if (maxPrice) filters.price.lte = parseFloat(maxPrice);
    }

    /* =====================================================
       🧾 Fetch Filtered + Sorted Products
    ===================================================== */
    const products = await prisma.product.findMany({
      where: filters,
      skip,
      take: Number(limit),
      orderBy: {
        price: sort === "desc" ? "desc" : "asc",
      },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        images: true,
        stock: true,
      },
    });

    /* =====================================================
       📦 Response
    ===================================================== */
    return res.status(200).json(products);
  } catch (error) {
    console.error("❌ Error fetching products:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

