// controllers/adminBannerController.js
import { PrismaClient } from "@prisma/client";
import cloudinary from "../utils/cloudinary.js";

const prisma = new PrismaClient();

/* =====================================================
   ➕ CREATE BANNER (Admin)
   - expects multipart/form-data with:
     - title (optional)
     - position (TOP | BOTTOM) -- required
     - image (file) OR imageUrl (string)
===================================================== */
export const createBanner = async (req, res) => {
  try {
    const { title } = req.body;
    const positionRaw = (req.body.position || "").toUpperCase();

    if (!["TOP", "BOTTOM"].includes(positionRaw)) {
      return res.status(400).json({
        message: "position must be 'TOP' or 'BOTTOM'",
      });
    }

    let imageUrl = req.body.imageUrl || null;

    // ✅ Upload to Cloudinary if file exists
    if (req.file && req.file.buffer) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "banners",
            transformation: [{ quality: "auto", fetch_format: "auto" }],
          },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(req.file.buffer);
      });
      imageUrl = uploadResult.secure_url;
    }

    if (!imageUrl) {
      return res.status(400).json({
        message: "Banner image is required (file or imageUrl)",
      });
    }

    const banner = await prisma.banner.create({
      data: {
        title: title || null,
        imageUrl,
        position: positionRaw,
      },
    });

    return res.status(201).json({
      message: "Banner created successfully",
      banner,
    });
  } catch (err) {
    console.error("❌ [ADMIN] createBanner error:", err);
    return res.status(500).json({ message: "Server error creating banner" });
  }
};

/* =====================================================
   📃 LIST BANNERS (Admin)
===================================================== */
export const listBanners = async (req, res) => {
  try {
    const banners = await prisma.banner.findMany({
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ banners });
  } catch (err) {
    console.error("❌ [ADMIN] listBanners error:", err);
    return res.status(500).json({ message: "Server error fetching banners" });
  }
};

/* =====================================================
   🔎 GET SINGLE BANNER
===================================================== */
export const getBannerById = async (req, res) => {
  try {
    const { id } = req.params;

    const banner = await prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      return res.status(404).json({ message: "Banner not found" });
    }

    return res.status(200).json({ banner });
  } catch (err) {
    console.error("❌ [ADMIN] getBannerById error:", err);
    return res.status(500).json({ message: "Server error fetching banner" });
  }
};

/* =====================================================
   ✏ UPDATE BANNER
   - supports updating title, position, replacing image (file) or providing imageUrl
===================================================== */
export const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const positionRaw = req.body.position
      ? req.body.position.toUpperCase()
      : undefined;

    if (positionRaw && !["TOP", "BOTTOM"].includes(positionRaw)) {
      return res.status(400).json({
        message: "position must be 'TOP' or 'BOTTOM'",
      });
    }

    let imageUrl = req.body.imageUrl;

    // ✅ Handle file upload if new image is provided
    if (req.file && req.file.buffer) {
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "banners",
            transformation: [{ quality: "auto", fetch_format: "auto" }],
          },
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(req.file.buffer);
      });
      imageUrl = uploadResult.secure_url;
    }

    const dataToUpdate = {
      ...(title && { title }),
      ...(positionRaw && { position: positionRaw }),
      ...(imageUrl && { imageUrl }),
    };

    const updated = await prisma.banner.update({
      where: { id },
      data: dataToUpdate,
    });

    return res.status(200).json({
      message: "Banner updated successfully",
      banner: updated,
    });
  } catch (err) {
    console.error("❌ [ADMIN] updateBanner error:", err);
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Banner not found" });
    }
    return res.status(500).json({ message: "Server error updating banner" });
  }
};

/* =====================================================
   🗑 DELETE BANNER
===================================================== */
export const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.banner.delete({ where: { id } });

    return res.status(200).json({ message: "Banner deleted successfully" });
  } catch (err) {
    console.error("❌ [ADMIN] deleteBanner error:", err);

    if (err.code === "P2025") {
      return res.status(404).json({ message: "Banner not found" });
    }

    return res.status(500).json({ message: "Server error deleting banner" });
  }
};
