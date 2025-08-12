import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { hasPermission } from "@/lib/auth/permissions/rbac";
import prisma from "@/lib/prisma";
import { z } from "zod";
import type {
  ApiResponse,
  ArticlesResponse,
  ArticleFilters,
  ArticleWithDetails,
} from "@/lib/api";

// Validation schemas
const articleParamsSchema = z.object({
  id: z.string().uuid("Invalid article ID"),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Validate params
    const { id } = articleParamsSchema.parse(params);

    // Fetch article
    const article = await prisma.article.findUnique({
      where: { id },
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
    });

    if (!article) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse<ArticleWithDetails>>(
      { success: true, data: article },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching article:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid article ID" },
        { status: 400 }
      );
    }

    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Validate params
    const rawParams = await params;
    const { id } = articleParamsSchema.parse(rawParams);

    // Check if article exists
    const existingArticle = await prisma.article.findUnique({
      where: { id },
      select: { id: true, title: true },
    });

    if (!existingArticle) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    // Delete article (cascade will handle related records)
    await prisma.article.delete({
      where: { id },
    });

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: `Article "${existingArticle.title}" has been deleted successfully`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting article:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid article ID" },
        { status: 400 }
      );
    }

    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
