import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { articleId, isFeatured } = await request.json();

    if (!articleId || typeof isFeatured !== "boolean") {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Jika mengatur featured, unfeature semua artikel lain yang sebelumnya featured
    if (isFeatured) {
      await prisma.article.updateMany({
        where: { isFeatured: true },
        data: { isFeatured: false },
      });
    }

    const updatedArticle = await prisma.article.update({
      where: { id: articleId },
      data: { isFeatured },
      select: {
        id: true,
        title: true,
        isFeatured: true,
      },
    });

    return NextResponse.json(updatedArticle);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
