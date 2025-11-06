// controllers/adminAnalyticsController.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/* =====================================================
   📊 1️⃣ Summary (Total Revenue, Orders, Users)
===================================================== */
export const getSummary = async (req, res) => {
  try {
    const [revenueAgg, orderCount, userCount] = await Promise.all([
      prisma.order.aggregate({
        _sum: { totalAmount: true },
      }),
      prisma.order.count(),
      prisma.user.count(),
    ]);

    res.json({
      totalRevenue: revenueAgg._sum.totalAmount || 0,
      totalOrders: orderCount || 0,
      totalUsers: userCount || 0,
    });
  } catch (error) {
    console.error("❌ getSummary error:", error);
    res.status(500).json({ message: "Server error fetching summary" });
  }
};

/* =====================================================
   📈 2️⃣ Sales by Day (Chart Data)
===================================================== */
export const getSalesByDay = async (req, res) => {
  try {
    const sales = await prisma.order.groupBy({
      by: ["createdAt"],
      _sum: { totalAmount: true },
      orderBy: { createdAt: "asc" },
    });

    const formatted = sales.map((s) => ({
      date: s.createdAt.toISOString().split("T")[0],
      revenue: s._sum.totalAmount || 0,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("❌ getSalesByDay error:", error);
    res.status(500).json({ message: "Server error fetching sales data" });
  }
};
/* =====================================================
   🏆 3️⃣ Top Products (Total Sold + Image)
===================================================== */
export const getTopProducts = async (req, res) => {
  try {
    // 🧾 Group order items by productId and calculate total quantity sold
    const topProducts = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    });

    // 🆔 Extract product IDs
    const productIds = topProducts.map((p) => p.productId);

    // 🖼 Fetch product details including image(s)
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        title: true,
        price: true,
        images: true, // ✅ Includes product images (string[] or single string)
      },
    });

    // 🧩 Merge product info with totalSold data
    const merged = topProducts.map((tp) => {
      const prod = products.find((p) => p.id === tp.productId);
      return {
        id: tp.productId,
        title: prod?.title || "Unknown Product",
        totalSold: tp._sum.quantity || 0,
        price: prod?.price || 0,
        image:
          Array.isArray(prod?.images) && prod.images.length > 0
            ? prod.images[0] // ✅ Take first image if array
            : prod?.images || null, // ✅ Handle single string case
      };
    });

    // ✅ Send response
    res.json(merged);
  } catch (error) {
    console.error("❌ getTopProducts error:", error);
    res.status(500).json({ message: "Server error fetching top products" });
  }
};
