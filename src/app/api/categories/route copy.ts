import { NextApiRequest, NextApiResponse } from "next";
import { withApiAuthorization } from "@/lib/auth/permissions/serverSidePermission";
import prisma from "@/lib/prisma";
import slugify from "slugify";

async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;

  switch (method) {
    case "GET":
      try {
        const categories = await prisma.category.findMany({
          orderBy: { name: "asc" },
        });
        return res.status(200).json(categories);
      } catch (error) {
        console.error("Error fetching categories:", error);
        return res.status(500).json({ error: "Failed to fetch categories" });
      }

    case "POST":
      try {
        const { name } = req.body;

        if (!name || typeof name !== "string") {
          return res.status(400).json({ error: "Category name is required" });
        }

        // Generate slug from name
        const slug = slugify(name, { lower: true });

        // Check if category with this name or slug already exists
        const existingCategory = await prisma.category.findFirst({
          where: {
            OR: [{ name }, { slug }],
          },
        });

        if (existingCategory) {
          return res
            .status(409)
            .json({ error: "Category with this name already exists" });
        }

        const newCategory = await prisma.category.create({
          data: {
            name,
            slug,
          },
        });

        return res.status(201).json(newCategory);
      } catch (error) {
        console.error("Error creating category:", error);
        return res.status(500).json({ error: "Failed to create category" });
      }

    default:
      res.setHeader("Allow", ["GET", "POST"]);
      return res.status(405).json({ error: `Method ${method} Not Allowed` });
  }
}

export default withApiAuthorization(handler, {
  requiredRoles: ["admin"],
});
