// middleware/uploadMiddleware.js
import multer from "multer";

/* =====================================================
   🧠 STORAGE: Keep files in memory (for Cloudinary upload)
===================================================== */
const storage = multer.memoryStorage();

/* =====================================================
   🧾 FILE VALIDATION (safe for React Native FormData)
===================================================== */
const fileFilter = (req, file, cb) => {
  try {
    if (!file || !file.mimetype) {
      // React Native FormData often omits mimetype, so allow it
      console.warn("⚠ Missing mimetype, allowing file (React Native quirk)");
      return cb(null, true);
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/heic", // 🧩 For iPhone uploads
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Invalid file type"));
    }
  } catch (err) {
    console.error("❌ File filter error:", err.message);
    cb(err, false);
  }
};

/* =====================================================
   ⚙ MULTER CONFIG (with error handling)
===================================================== */
export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

/* =====================================================
   🧯 Global error wrapper for multer (to avoid crashing)
===================================================== */
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.error("⚠ Multer upload error:", err.message);
    return res.status(400).json({ message: "Image upload failed" });
  } else if (err) {
    console.error("⚠ Upload middleware error:", err.message);
    return res.status(400).json({ message: err.message });
  }

  next();
};



