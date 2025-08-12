// app/api/articles/homepage/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const limit = parseInt(searchParams.get("limit") || "10");
    const featured = searchParams.get("featured") === "true";

    // Base query conditions
    const whereConditions: any = {
      published: true,
    };

    // Add category filter if specified
    if (category && category !== "Semua") {
      whereConditions.category = {
        name: category,
      };
    }

    // Add featured filter if specified
    if (featured) {
      whereConditions.isFeatured = true;
    }

    // Get articles with related data
    const articles = await prisma.article.findMany({
      where: whereConditions,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        featuredImage: true,
        isFeatured: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
        tags: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        _count: {
          select: {
            comments: true,
            savedBy: true,
          },
        },
      },
      orderBy: [
        { isFeatured: "desc" },
        { publishedAt: "desc" },
        { createdAt: "desc" },
      ],
      take: limit,
    });

    // Transform articles to match the expected format
    const transformedArticles = articles.map((article) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      image: article.featuredImage || "/placeholder-image.jpg",
      category: article.category.name,
      categorySlug: article.category.slug,
      time: formatTimeAgo(article.publishedAt || article.createdAt),
      author: article.author.name,
      authorAvatar: article.author.avatarUrl,
      views: generateRandomViews(), // You can implement view tracking later
      excerpt: article.excerpt,
      featured: article.isFeatured,
      publishedAt: article.publishedAt,
      createdAt: article.createdAt,
      tags: article.tags,
      commentsCount: article._count.comments,
      savedCount: article._count.savedBy,
    }));

    return NextResponse.json({
      success: true,
      data: transformedArticles,
      total: transformedArticles.length,
    });
  } catch (error) {
    console.error("Error fetching homepage articles:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch articles",
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

// Helper function to format time ago
function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return `${diffInSeconds} detik yang lalu`;
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} menit yang lalu`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} jam yang lalu`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} hari yang lalu`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `${diffInWeeks} minggu yang lalu`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} bulan yang lalu`;
  }

  const diffInYears = Math.floor(diffInDays / 365);
  return `${diffInYears} tahun yang lalu`;
}

// Temporary function to generate random views (implement proper view tracking later)
function generateRandomViews(): string {
  const views = Math.floor(Math.random() * 10000) + 100;
  if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}k`;
  }
  return views.toString();
}
