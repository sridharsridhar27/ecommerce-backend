import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/* =====================================================
   📦 GET ORDER + STATUS HISTORY
===================================================== */
export const getOrderWithTracking = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: {
        address: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (err) {
    console.error("❌ getOrderWithTracking error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   ⚙ UPDATE ORDER STATUS (Admin only)
===================================================== */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, message } = req.body;

    // 🧩 Validate status
    const validStatuses = [
      "PENDING",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    // 🧭 Update order
    const updatedOrder = await prisma.order.update({
      where: { id: Number(id) },
      data: {
        status,
        updatedAt: new Date(),
        statusHistory: {
          create: {
            status,
            message: message || `Status changed to ${status}`,
          },
        },
      },
      include: {
        statusHistory: true,
      },
    });

    res.json({
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch (err) {
    console.error("❌ updateOrderStatus error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};
