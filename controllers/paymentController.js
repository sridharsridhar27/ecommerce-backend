// controllers/paymentController.js
import Stripe from "stripe";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

dotenv.config();

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/* =====================================================
   💳 Create PaymentIntent (Stripe Only)
   ===================================================== */
export const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency } = req.body;

    console.log("==============================================");
    console.log("💳 [PAYMENT INTENT START]");
    console.log("➡ Amount:", amount);
    console.log("➡ Currency:", currency);
    console.log("==============================================");

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Valid amount is required" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: currency || "inr",
      automatic_payment_methods: { enabled: true },
    });

    console.log("✅ PaymentIntent Created:", paymentIntent.id);
    console.log("==============================================");

    return res.status(200).json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("❌ createPaymentIntent error:", error.message);
    console.log("==============================================");

    return res.status(500).json({
      message: "Error creating payment intent",
      error: error.message,
    });
  }
};

/* =====================================================
   🪝 Stripe Webhook — Verify Payment Events
   ===================================================== */
export const stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error("❌ Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    console.log("==============================================");
    console.log("🪝 [STRIPE WEBHOOK EVENT]", event.type);

    switch (event.type) {
      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object;
        console.log("✅ Payment succeeded:", paymentIntent.id);

        await prisma.order.updateMany({
          where: { paymentId: paymentIntent.id },
          data: { paymentStatus: "PAID" },
        });

        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object;
        console.log("❌ Payment failed:", paymentIntent.id);
        break;
      }

      default:
        console.log(`⚠ Unhandled event type: ${event.type}`);
    }

    console.log("==============================================");
    return res.json({ received: true });
  } catch (error) {
    console.error("⚠ Webhook processing error:", error.message);
    console.log("==============================================");
    return res.status(500).send("Internal Server Error");
  }
};
