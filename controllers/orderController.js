import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();


/* =====================================================
   🧾 Create Order (COD + Stripe)
/* =====================================================
   🧾 Create Order (COD + Stripe)
===================================================== */


export const createOrder = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { addressId, paymentMethod, paymentId, totalAmount } = req.body;

    if (!addressId) {
      return res.status(400).json({ message: "Address ID is required" });
    }

    // 🛒 Fetch user's cart with products
    const cart = await prisma.cart.findFirst({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // 💰 Calculate total amount
    const finalAmount = cart.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    // 💾 Transaction
    const order = await prisma.$transaction(async (tx) => {
      // 1️⃣ Create the order
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalAmount: finalAmount,
          paymentMethod,
          paymentId: paymentId || null,
          paymentStatus: paymentMethod === "STRIPE" ? "PAID" : "PENDING",
          addressId,
          status: "PENDING",
        },
      });

      // 2️⃣ Create order items
      const orderItemsData = cart.items.map((item) => ({
        orderId: newOrder.id,
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      }));

      console.log("🧱 Creating OrderItems:", orderItemsData); // 👈 DEBUG LOG

      await tx.orderItem.createMany({ data: orderItemsData });

      // 3️⃣ Clear the user's cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    console.log("✅ Order + Items created successfully");
    res.status(201).json({
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    console.error("❌ Order creation error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


/* =====================================================
   📦 Get Order by ID (Order Confirmation Screen)
   ===================================================== */
/* =====================================================
   📦 Get Order by ID (User — Order Tracking Screen)
   ===================================================== */
export const getOrderById = async (req, res) => {
  try {
    console.log("🔍 [ORDER CONTROLLER] Fetching order by ID:", req.params.id);

    const orderId = parseInt(req.params.id);
    if (isNaN(orderId)) {
      console.log("❌ Invalid Order ID:", req.params.id);
      return res.status(400).json({ message: "Invalid order ID" });
    }

    // ✅ Fetch full order details with relations
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        address: true,
        user: { select: { id: true, name: true, email: true } },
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
      console.log("❌ Order not found:", orderId);
      return res.status(404).json({ message: "Order not found" });
    }

    // ✅ Security: user can view only their own orders
    if (order.userId !== req.user.id) {
      console.log("🚫 Access denied for user:", req.user.id);
      return res.status(403).json({ message: "Access denied" });
    }

    console.log(`✅ Order ${order.id} fetched successfully.`);
    return res.status(200).json(order); // ✅ return directly, not { order: {...} }
  } catch (err) {
    console.error("❌ getOrderById error:", err);
    return res.status(500).json({ message: "Server error fetching order" });
  }
};
