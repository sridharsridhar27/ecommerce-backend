import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/* =====================================================
   🏠 Add a New Address
   ===================================================== */
export const addAddress = async (req, res) => {
  try {
    const { line1, city, state, pincode, phone } = req.body;
    const userId = req.user.id;

    /* -------------------------------------------------
       🧾 Validate Input
    ------------------------------------------------- */
    if (!line1 || !city || !state || !pincode || !phone) {
      return res.status(400).json({ message: "All fields are required" });
    }

    /* -------------------------------------------------
       💾 Save Address to Database
    ------------------------------------------------- */
    const address = await prisma.address.create({
      data: {
        userId,
        line1,
        city,
        state,
        pincode,
        phone,
      },
    });

    /* -------------------------------------------------
       ✅ Success Response
    ------------------------------------------------- */
    res.status(201).json({
      message: "Address saved successfully",
      address,
    });
  } catch (error) {
    console.error("❌ Add address error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
