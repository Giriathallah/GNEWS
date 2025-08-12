// app/api/user/home/politics/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const politicsArticles = await prisma.article.findMany({
      where: {
        published: true,
        category: {
          name: "Politik", // Make sure you have this category in your database
        },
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
      take: 4, // 1 featured + 3 side articles
    });

    const transformedArticles = politicsArticles.map((article) => ({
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
    console.error("Error fetching politics articles:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
