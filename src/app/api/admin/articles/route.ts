import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { hasPermission } from "@/lib/auth/permissions/rbac";
import prisma from "@/lib/prisma";
import { z } from "zod";
import type { ApiResponse, ArticlesResponse, ArticleFilters } from "@/lib/api";

// Validation schemas
const articlesQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10)),
  search: z.string().optional(),
  status: z.enum(["all", "published", "draft"]).optional().default("all"),
  featured: z.enum(["all", "featured", "regular"]).optional().default("all"),
  categoryId: z.string().uuid().optional(),
  authorId: z.string().uuid().optional(),
  sortBy: z
    .enum(["createdAt", "publishedAt", "title", "updatedAt"])
    .optional()
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

export async function GET(request: NextRequest) {
  try {
    // Authentication & Authorization
    const user = await getCurrentUser({ withFullUser: true });
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    if (!hasPermission(user.role, "set:news-status")) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());

    const validatedParams = articlesQuerySchema.parse(queryParams);
    const {
      page,
      limit,
      search,
      status,
      featured,
      categoryId,
      authorId,
      sortBy,
      sortOrder,
    } = validatedParams;

    // Build where clause for filtering
    const where: any = {};

    // Search filter
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { excerpt: { contains: search } },
        { author: { name: { contains: search } } },
      ];
    }

    // Status filter
    if (status !== "all") {
      where.published = status === "published";
    }

    // Featured filter
    if (featured !== "all") {
      where.isFeatured = featured === "featured";
    }

    // Category filter
    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Author filter
    if (authorId) {
      where.authorId = authorId;
    }

    // Pagination
    const skip = (page - 1) * limit;

    // Execute queries
    const [articles, totalCount] = await Promise.all([
      prisma.article.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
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
          },
          _count: {
            select: {
              comments: true,
              savedBy: true,
            },
          },
        },
      }),
      prisma.article.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    const response: ArticlesResponse = {
      articles,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages,
      },
      filters: { search, status, featured, categoryId, authorId },
    };

    return NextResponse.json<ApiResponse<ArticlesResponse>>(
      { success: true, data: response },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching articles:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Invalid query parameters",
          message: error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
