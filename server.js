// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bodyParser from "body-parser";
import { PrismaClient } from "@prisma/client"; // ✅ For DB health check
import { stripeWebhook } from "./controllers/paymentController.js";

// 🛣 Route Imports
import addressRoutes from "./routes/addressRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import homeRoutes from "./routes/homeRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import orderTrackingRoutes from "./routes/orderTrackingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import subcategoryRoutes from "./routes/subcategoryRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";
import adminCategoryRoutes from "./routes/adminCategoryRoutes.js";
import adminSubcategoryRoutes from "./routes/adminSubcategoryRoutes.js";
import adminProductRoutes from "./routes/adminProductRoutes.js";
import adminBannerRoutes from "./routes/adminBannerRoutes.js";
import adminOrderRoutes from "./routes/adminOrderRoutes.js";
import adminUserRoutes from "./routes/adminUserRoutes.js";
import adminAnalyticsRoutes from "./routes/adminAnalyticsRoutes.js";

dotenv.config();

/* =====================================================
   🩺 Database Health Check (Non-blocking)
===================================================== */
const prisma = new PrismaClient();

(async () => {
  try {
    console.log("🔍 Checking database connection...");
    await prisma.$connect();
    console.log("✅ Database connected successfully!");
  } catch (err) {
    console.error("⚠ Database connection failed!");
    console.error("💡 Hint: Your Neon DB might be sleeping or unreachable.");
    console.error("➡ Error:", err.message);
  } finally {
    await prisma.$disconnect();
  }
})();

/* =====================================================
   ⚙ Express Setup & CORS
===================================================== */
const app = express();
app.use(cors());

// ✅ Log every incoming request (dev-safe)
app.use((req, res, next) => {
  console.log(`➡️  [${req.method}] ${req.originalUrl}`);
  next();
});

/* =====================================================
   🪝 Stripe Webhook — raw body ONLY for this route
===================================================== */
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

/* =====================================================
   ⚙ Body Parsing (JSON + FormData Safe)
===================================================== */
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

// ⚠ Skip JSON parsing for multipart/form-data (important for multer)
app.use((req, res, next) => {
  const contentType = req.headers["content-type"];
  if (contentType && contentType.includes("multipart/form-data")) {
    return next(); // multer handles this
  }
  express.json({ limit: "10mb" })(req, res, next);
});

/* =====================================================
   🔁 Method Override for Expo PUT/PATCH via FormData
===================================================== */
app.use((req, res, next) => {
  if (req.method === "POST" && req.query._method) {
    const override = req.query._method.toUpperCase();
    if (["PUT", "PATCH", "DELETE"].includes(override)) {
      console.log(`🔁 Method override detected — changing ${req.method} → ${override}`);
      req.method = override;
    }
  }
  next();
});

/* =====================================================
   🚏 API Routes
===================================================== */
app.use("/api/address", addressRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/home", homeRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/order-tracking", orderTrackingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/products", productRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/subcategories", subcategoryRoutes);
app.use("/api/users", userRoutes);
app.use("/api/wishlist", wishlistRoutes);

// 🛠 Admin routes
app.use("/api/admin", adminAuthRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/admin/subcategories", adminSubcategoryRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin/banners", adminBannerRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/admin", adminUserRoutes);
app.use("/api/admin/analytics", adminAnalyticsRoutes);

/* =====================================================
   🧭 Root Route
===================================================== */
app.get("/", (req, res) => res.send("🛍 E-Commerce API is running..."));

/* =====================================================
   💚 Health Route (Optional for Frontend Ping)
===================================================== */
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$connect();
    res.json({ server: "🟢 OK", database: "🟢 Connected" });
  } catch (error) {
    res.status(500).json({
      server: "🟢 OK",
      database: "🔴 Disconnected",
      message: "Neon DB might be sleeping or unreachable.",
    });
  } finally {
    await prisma.$disconnect();
  }
});

/* =====================================================
   ⚠ Global Error Handler
===================================================== */
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    console.error("⚠ Bad JSON payload:", err.message);
    return res.status(400).json({ message: "Invalid JSON format" });
  }

  console.error("⚠ Global Error:", err);
  res.status(500).json({ message: "Internal Server Error" });
});

/* =====================================================
   🚀 Server Start
===================================================== */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

export default app;

