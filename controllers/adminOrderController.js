// controllers/adminOrderController.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/* =====================================================
   📦 GET ALL ORDERS (Admin)
   ===================================================== */
export const listOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        address: true,
        items: {
          include: {
            product: {
              select: { id: true, title: true, images: true, price: true },
            },
          },
        },
      },
    });

    return res.status(200).json({ orders });
  } catch (err) {
    console.error("❌ [ADMIN] listOrders error:", err);
    return res.status(500).json({ message: "Server error fetching orders" });
  }
};

/* =====================================================
   🔍 GET ORDER DETAILS BY ID
   ===================================================== */
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: {
        user: { select: { id: true, name: true, email: true } },
        address: true,
        items: {
          include: {
            product: {
              select: { id: true, title: true, images: true, price: true },
            },
          },
        },
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({ order });
  } catch (err) {
    console.error("❌ [ADMIN] getOrderById error:", err);
    return res.status(500).json({ message: "Server error fetching order" });
  }
};

/* =====================================================
   ✏️ UPDATE ORDER STATUS
   ===================================================== */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, message } = req.body;

    // ✅ Validate status
    const validStatuses = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    // ✅ Find existing order
    const order = await prisma.order.findUnique({ where: { id: Number(id) } });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // ✅ Update order
    const updatedOrder = await prisma.order.update({
      where: { id: Number(id) },
      data: {
        status,
        updatedAt: new Date(),
        statusHistory: {
          create: {
            status,
            message: message || `Order marked as ${status}`,
          },
        },
      },
      include: {
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    console.log(`✅ [ADMIN] Order #${id} updated to ${status}`);
    return res.status(200).json({
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch (err) {
    console.error("❌ [ADMIN] updateOrderStatus error:", err);
    return res.status(500).json({ message: "Server error updating order" });
  }
};
