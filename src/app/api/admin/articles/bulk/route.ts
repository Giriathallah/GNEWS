import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { hasPermission } from "@/lib/auth/permissions/rbac";
import prisma from "@/lib/prisma";
import { z } from "zod";
import type { ApiResponse } from "@/lib/api";

const bulkActionSchema = z.object({
  action: z.enum(["delete", "feature", "unfeature", "publish", "unpublish"]),
  articleIds: z
    .array(z.string().uuid())
    .min(1, "At least one article ID is required"),
});

export async function POST(request: NextRequest) {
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

    // Parse and validate request body
    const body = await request.json();
    const { action, articleIds } = bulkActionSchema.parse(body);

    // Check if all articles exist
    const existingArticles = await prisma.article.findMany({
      where: { id: { in: articleIds } },
      select: { id: true, title: true, published: true },
    });

    if (existingArticles.length !== articleIds.length) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Some articles not found" },
        { status: 404 }
      );
    }

    let result;
    let message = "";

    switch (action) {
      case "delete":
        result = await prisma.article.deleteMany({
          where: { id: { in: articleIds } },
        });
        message = `${result.count} articles deleted successfully`;
        break;

      case "feature":
        // Only feature published articles
        const publishedIds = existingArticles
          .filter((article) => article.published)
          .map((article) => article.id);

        if (publishedIds.length === 0) {
          return NextResponse.json<ApiResponse>(
            {
              success: false,
              error: "Only published articles can be featured",
            },
            { status: 400 }
          );
        }

        result = await prisma.article.updateMany({
          where: { id: { in: publishedIds } },
          data: { isFeatured: true },
        });
        message = `${result.count} articles set as featured`;
        break;

      case "unfeature":
        result = await prisma.article.updateMany({
          where: { id: { in: articleIds } },
          data: { isFeatured: false },
        });
        message = `${result.count} articles removed from featured`;
        break;

      case "publish":
        result = await prisma.article.updateMany({
          where: { id: { in: articleIds } },
          data: {
            published: true,
            publishedAt: new Date(),
          },
        });
        message = `${result.count} articles published`;
        break;

      case "unpublish":
        result = await prisma.article.updateMany({
          where: { id: { in: articleIds } },
          data: {
            published: false,
            publishedAt: null,
            isFeatured: false, // Remove from featured when unpublishing
          },
        });
        message = `${result.count} articles unpublished`;
        break;
    }

    return NextResponse.json<ApiResponse>(
      { success: true, message, data: { affected: result.count } },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error performing bulk action:", error);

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
