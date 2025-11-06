import { PrismaClient, BannerPosition } from "@prisma/client";
const prisma = new PrismaClient();

export const getHomeData = async (req, res) => {
  try {
    // 🏷️ Top & Bottom Banners (enum-safe filters)
    const banners_top = await prisma.banner.findMany({
      where: { position: BannerPosition.TOP }, // ✅ use enum constant
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        imageUrl: true,
      },
    });

    const banners_bottom = await prisma.banner.findMany({
      where: { position: BannerPosition.BOTTOM }, // ✅ use enum constant
      orderBy: { createdAt: "desc" },
      take: 3,
      select: {
        id: true,
        title: true,
        imageUrl: true,
      },
    });

    // 🗂️ Categories + Subcategories
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
      take: 6,
      select: {
        id: true,
        name: true,
        imageUrl: true,
        subcategories: {
          take: 3, // ✅ optional limit
          select: {
            id: true,
            name: true,
            imageUrl: true,
          },
        },
      },
    });

    // 🧩 Featured Subcategories
    const featured_subcategories = await prisma.subcategory.findMany({
      orderBy: { createdAt: "asc" },
      take: 6,
      select: {
        id: true,
        name: true,
        imageUrl: true,
        category: {
          select: { name: true },
        },
      },
    });

    // 📦 Trending Products (most recent)
    const trending_products = await prisma.product.findMany({
      orderBy: { createdAt: "asc" },
      take: 10,
      select: {
        id: true,
        title: true,
        price: true,
        images: true, // ✅ Array of image URLs
        stock: true,
        subcategory: {
          select: { name: true },
        },
      },
    });

    // ✅ Send unified response
    res.json({
      banners_top: banners_top || [],
      categories: categories || [],
      featured_subcategories: featured_subcategories || [],
      trending_products: trending_products || [],
      banners_bottom: banners_bottom || [],
    });
  } catch (error) {
    console.error("HOME API ERROR:", error);
    res.status(500).json({
      message: "Error fetching home data",
      error: error.message,
    });
  }
};


