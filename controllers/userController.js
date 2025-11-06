// controllers/userController.js
import { PrismaClient } from "@prisma/client";
import cloudinary from "../utils/cloudinary.js";

const prisma = new PrismaClient();

/* =====================================================
   👤 GET USER PROFILE
   ===================================================== */
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true, // ✅ ensures avatar is always included
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // ✅ Return full user data including avatar
    return res.status(200).json({ user });
  } catch (error) {
    console.error("❌ getProfile error:", error);
    return res
      .status(500)
      .json({ message: "Server error fetching user profile" });
  }
};

/* =====================================================
   ✏ UPDATE USER PROFILE (Name, Phone)
   ===================================================== */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone } = req.body;

    // 🚫 Validate input
    if (!name && !phone) {
      return res
        .status(400)
        .json({ message: "No fields provided for update" });
    }

    // ✅ Update fields dynamically
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(phone && { phone }),
        updatedAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("❌ updateProfile error:", error);
    return res.status(500).json({ message: "Error updating profile" });
  }
};

/* =====================================================
   🖼 UPDATE AVATAR (Cloudinary Upload)
   ===================================================== */
export const updateAvatar = async (req, res) => {
  try {
    const userId = req.user.id;

    // 🚫 Ensure image exists
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: "No image file provided" });
    }

    // ✅ Upload from buffer to Cloudinary
    const uploadFromBuffer = () =>
      new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "users/avatars",
            transformation: [
              {
                width: 200,
                height: 200,
                crop: "fill",
                gravity: "auto",
                radius: "max",
                quality: "auto",
                fetch_format: "auto",
              },
            ],
          },
          (err, result) => {
            if (err) return reject(err);
            resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });

    const result = await uploadFromBuffer();

    // ✅ Save URL in database
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: result.secure_url },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      message: "Avatar updated successfully",
      avatarUrl: updatedUser.avatarUrl,
      user: updatedUser,
    });
  } catch (error) {
    console.error("❌ updateAvatar error:", error);
    return res.status(500).json({ message: "Error updating avatar" });
  }
};

/* =====================================================
   ❌ REMOVE PROFILE AVATAR
   ===================================================== */
export const removeAvatar = async (req, res) => {
  try {
    const userId = req.user.id;

    // ✅ Fetch current avatar
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true },
    });

    if (!user || !user.avatarUrl) {
      return res.status(400).json({ message: "No avatar to remove" });
    }

    // ✅ Extract public ID from Cloudinary URL
    const publicIdMatch = user.avatarUrl.match(/\/upload\/(?:v\d+\/)?(.+?)\.\w+$/);
    if (publicIdMatch) {
      const publicId = publicIdMatch[1];
      await cloudinary.uploader.destroy(publicId);
    }

    // ✅ Remove avatar reference from DB
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
      },
    });

    // ✅ Success response
    return res.status(200).json({
      message: "Avatar removed successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("❌ removeAvatar error:", error);
    return res.status(500).json({ message: "Error removing avatar" });
  }
};





