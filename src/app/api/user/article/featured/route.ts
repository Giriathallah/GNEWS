// app/api/user/home/featured/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const featuredArticles = await prisma.article.findMany({
      where: {
        isFeatured: true,
        published: true,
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
      take: 5, // For carousel slides
    });

    const transformedArticles = featuredArticles.map((article) => ({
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
    console.error("Error fetching featured articles:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
