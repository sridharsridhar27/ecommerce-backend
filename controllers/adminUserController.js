import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/* =====================================================
   👥 GET ALL USERS (with stats)
   ===================================================== */
export const listUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { orders: true } },
        orders: { select: { totalAmount: true } },
      },
    });

    // 🧮 Calculate total spent for each user
    const result = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
      totalOrders: u._count.orders,
      totalSpent: u.orders.reduce((sum, o) => sum + o.totalAmount, 0),
    }));

    res.status(200).json({ users: result });
  } catch (error) {
    console.error("❌ listUsers error:", error);
    res.status(500).json({ message: "Server error fetching users" });
  }
};

/* =====================================================
   👤 GET USER DETAILS BY ID
   ===================================================== */
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            totalAmount: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    const totalSpent = user.orders.reduce(
      (sum, o) => sum + o.totalAmount,
      0
    );

    res.status(200).json({
      ...user,
      totalOrders: user.orders.length,
      totalSpent,
    });
  } catch (error) {
    console.error("❌ getUserById error:", error);
    res.status(500).json({ message: "Server error fetching user" });
  }
};

/* =====================================================
   🗑 DELETE USER
 // controllers/adminUserController.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
/* =====================================================
   🧹 Delete User (Removes All Related Data Safely)
===================================================== */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`🧹 Deleting user and related data: ${id}`);

    // 1️⃣ Delete order items linked through user's orders
    const userOrders = await prisma.order.findMany({
      where: { userId: id },
      select: { id: true },
    });
    const orderIds = userOrders.map((o) => o.id);

    if (orderIds.length > 0) {
      await prisma.orderItem.deleteMany({
        where: { orderId: { in: orderIds } },
      });
    }

    // 2️⃣ Delete orders
    await prisma.order.deleteMany({ where: { userId: id } });

    // 3️⃣ Delete addresses
    await prisma.address.deleteMany({ where: { userId: id } });

    // 4️⃣ Delete cart
    await prisma.cart.deleteMany({ where: { userId: id } });

    // 5️⃣ Finally delete the user
    await prisma.user.delete({
      where: { id },
    });

    console.log(`✅ User ${id} and all related data deleted.`);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("❌ deleteUser error:", err);
    res.status(500).json({ message: "Server error deleting user" });
  }
};