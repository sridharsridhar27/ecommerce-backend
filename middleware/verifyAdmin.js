// middleware/verifyAdmin.js
export const verifyAdmin = (req, res, next) => {
  try {
    // ✅ Check if user is attached to the request
    if (!req.user) {
      return res
        .status(401)
        .json({ message: "Unauthorized - No user data found" });
    }

    // ✅ Check if the user role is admin
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Access denied. Admins only." });
    }

    // ✅ Proceed to next middleware or route handler
    next();
  } catch (error) {
    console.error("❌ verifyAdmin error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};
