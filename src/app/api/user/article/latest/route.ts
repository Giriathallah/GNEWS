// app/api/user/home/latest/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const limit = Number(searchParams.get("limit")) || 6;

    const latestArticles = await prisma.article.findMany({
      where: {
        published: true,
        category: category ? { name: category } : undefined,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
        category: true,
      },
      orderBy: {
        publishedAt: "desc",
      },
      take: limit,
    });

    const transformedArticles = latestArticles.map((article) => ({
      id: article.id,
      title: article.title,
      excerpt: article.excerpt,
      image: article.featuredImage,
      category: article.category.name,
      author: article.author.name,
      authorAvatar: article.author.avatarUrl,
      publishedAt: article.publishedAt?.toISOString(),
      slug: article.slug,
    }));

    return NextResponse.json({
      success: true,
      data: transformedArticles,
    });
  } catch (error) {
    console.error("Error fetching latest articles:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
