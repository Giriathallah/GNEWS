// app/api/user/search/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    if (!query) {
      return NextResponse.json([]);
    }

    // For MySQL, we need to handle JSON search differently
    const results = await prisma.$queryRaw`
      SELECT 
        a.id, 
        a.title, 
        a.slug, 
        a.excerpt, 
        a.featuredImage, 
        a.publishedAt,
        JSON_OBJECT('name', c.name, 'slug', c.slug) as category
      FROM Article a
      JOIN Category c ON a.categoryId = c.id
      WHERE 
        a.published = true AND
        (
          a.title LIKE ${`%${query}%`} OR
          a.excerpt LIKE ${`%${query}%`} OR
          JSON_EXTRACT(a.content, '$.content') LIKE ${`%${query}%`}
        )
      ORDER BY a.publishedAt DESC
      LIMIT 5
    `;

    // Transform the raw results to match the expected format
    const formattedResults = results.map((result: any) => ({
      id: result.id,
      title: result.title,
      slug: result.slug,
      excerpt: result.excerpt,
      featuredImage: result.featuredImage,
      publishedAt: result.publishedAt,
      category: {
        name: result.category.name,
        slug: result.category.slug,
      },
    }));

    return NextResponse.json(formattedResults);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
