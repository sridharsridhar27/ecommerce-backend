import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/* =====================================================
   🧮 Helper Function: Calculate Cart Subtotal
   ===================================================== */
const calcSubtotal = (items) =>
  items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);

/* =====================================================
   🛒 Get User Cart
   ===================================================== */
export const getCart = async (req, res) => {
  try {
    const userId = req.user.id; // ✅ from auth middleware

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, price: true, images: true },
            },
          },
        },
      },
    });

    if (!cart) return res.json({ cart: null, subtotal: 0 });

    const subtotal = calcSubtotal(cart.items);
    res.json({ cart, subtotal });
  } catch (err) {
    console.error("getCart:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   ➕ Add to Cart
   ===================================================== */
export const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity = 1 } = req.body;

    // ✅ Check product exists
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ message: "Product not found" });

    // ✅ Ensure user has a cart
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) cart = await prisma.cart.create({ data: { userId } });

    // ✅ Check if item already exists
    const existingItem = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
      });
    }

    // ✅ Return updated cart
    const updatedCart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });

    res.json({ cart: updatedCart, subtotal: calcSubtotal(updatedCart.items) });
  } catch (err) {
    console.error("addToCart:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   📝 Update Cart Item Quantity
   ===================================================== */
export const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;
    const { quantity } = req.body;

    const item = await prisma.cartItem.findUnique({
      where: { id: Number(itemId) },
      include: { cart: true },
    });

    if (!item) return res.status(404).json({ message: "Item not found" });
    if (item.cart.userId !== userId) return res.status(403).json({ message: "Forbidden" });

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: Number(itemId) } });
    } else {
      await prisma.cartItem.update({
        where: { id: Number(itemId) },
        data: { quantity },
      });
    }

    const updated = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });

    res.json({ cart: updated, subtotal: calcSubtotal(updated.items) });
  } catch (err) {
    console.error("updateCartItem:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =====================================================
   ❌ Remove Cart Item
   ===================================================== */
export const removeCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId } = req.params;

    const item = await prisma.cartItem.findUnique({
      where: { id: Number(itemId) },
      include: { cart: true },
    });

    if (!item) return res.status(404).json({ message: "Item not found" });
    if (item.cart.userId !== userId) return res.status(403).json({ message: "Forbidden" });

    await prisma.cartItem.delete({ where: { id: Number(itemId) } });

    const updated = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });

    res.json({ cart: updated, subtotal: calcSubtotal(updated.items) });
  } catch (err) {
    console.error("removeCartItem:", err);
    res.status(500).json({ message: "Server error" });
  }
};
