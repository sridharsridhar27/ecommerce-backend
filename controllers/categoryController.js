import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const getSubcategoriesByCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subcategories = await prisma.subcategory.findMany({
      where: { categoryId: id },
      select: { id: true, name: true, imageUrl: true },
      orderBy: { createdAt: "asc" },
    });

    res.json(subcategories);
  } catch (error) {
    console.error("Error fetching subcategories:", error);
    res.status(500).json({ message: "Server error" });
  }
};
