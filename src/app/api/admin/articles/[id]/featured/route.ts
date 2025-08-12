import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { hasPermission } from "@/lib/auth/permissions/rbac";
import prisma from "@/lib/prisma";
import { z } from "zod";
import type { ApiResponse, ArticleWithDetails } from "@/lib/api";

// Schema to validate the article ID parameter
const articleParamsSchema = z.object({
  id: z.string().uuid({ message: "Invalid Article ID format" }),
});

const featuredUpdateSchema = z.object({
  isFeatured: z.boolean(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: { id: string } }
) {
  try {
    // const { params } = context;
    // Authentication & Authorization
    const user = await getCurrentUser({ withFullUser: true });
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    if (!hasPermission(user.role, "manage:featured-news")) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    // Validate params
    const params = await context.params;
    const id = articleParamsSchema.parse(params).id;

    // Parse and validate request body
    const body = await request.json();
    const { isFeatured } = featuredUpdateSchema.parse(body);

    // Check if article exists and is published
    const existingArticle = await prisma.article.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        published: true,
        isFeatured: true,
      },
    });

    if (!existingArticle) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    // Only published articles can be featured
    if (isFeatured && !existingArticle.published) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Only published articles can be featured" },
        { status: 400 }
      );
    }

    // Update featured status
    const updatedArticle = await prisma.article.update({
      where: { id },
      data: { isFeatured },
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

    const action = isFeatured ? "added to" : "removed from";
    const message = `Article "${updatedArticle.title}" has been ${action} featured articles`;

    return NextResponse.json<ApiResponse<ArticleWithDetails>>(
      {
        success: true,
        data: updatedArticle,
        message,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating featured status:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Invalid request data" },
        { status: 400 }
      );
    }

    return NextResponse.json<ApiResponse>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
