import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface Params {
  slug: string;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Params }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(
      50,
      Math.max(1, parseInt(searchParams.get("limit") || "12"))
    );
    const skip = (page - 1) * limit;

    const sortBy = searchParams.get("sortBy") || "publishedAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    const allowedSortFields = [
      "publishedAt",
      "createdAt",
      "updatedAt",
      "title",
    ];
    const allowedSortOrders = ["asc", "desc"];

    if (
      !allowedSortFields.includes(sortBy) ||
      !allowedSortOrders.includes(sortOrder)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid sort parameters",
          details:
            "sortBy must be one of: publishedAt, createdAt, updatedAt, title. sortOrder must be asc or desc.",
        },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          error: "Category not found",
          details: `No category found with slug: ${slug}`,
        },
        { status: 404 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const orderBy: any = {};
    if (sortBy === "title") {
      orderBy.title = sortOrder;
    } else {
      orderBy[sortBy] = sortOrder;
    }

    const [articles, totalCount] = await Promise.all([
      prisma.article.findMany({
        where: {
          published: true,
          categoryId: category.id,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          tags: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
            take: 5,
          },
          _count: {
            select: {
              comments: true,
              savedBy: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.article.count({
        where: {
          published: true,
          categoryId: category.id,
        },
      }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      success: true,
      data: {
        category,
        articles,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit,
        },
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: crypto.randomUUID(),
      },
    });
  } catch (error) {
    console.error("Error fetching articles by category:", error);

    if (error instanceof Error) {
      if (error.message.includes("connect")) {
        return NextResponse.json(
          {
            success: false,
            error: "Database connection error",
            details:
              "Unable to connect to the database. Please try again later.",
          },
          { status: 503 }
        );
      }

      if (error.message.includes("timeout")) {
        return NextResponse.json(
          {
            success: false,
            error: "Request timeout",
            details: "The request took too long to process. Please try again.",
          },
          { status: 408 }
        );
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        details: "An unexpected error occurred while processing your request.",
      },
      { status: 500 }
    );
  }
}
