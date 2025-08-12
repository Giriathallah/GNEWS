// app/api/tags/popular/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const popularTags = await prisma.tag.findMany({
      orderBy: {
        articles: {
          _count: "desc",
        },
      },
      take: 10,
      select: {
        name: true,
        slug: true, // Include slug in the response
      },
    });

    return NextResponse.json({
      success: true,
      data: popularTags, // Now returns array of objects with name and slug
    });
  } catch (error) {
    console.error("Error fetching popular tags:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
