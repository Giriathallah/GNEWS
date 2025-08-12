// app/api/journalist/articles/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import slugify from "slugify";
// import { hasPermission } from "@/lib/auth/permissions/rbac";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { authorizeResourceAction } from "@/lib/auth/permissions/serverSidePermission";
import prisma from "@/lib/prisma";
import { checkAuthorization } from "@/lib/auth/permissions/serverSidePermission";

// Schema validation for article update
const articleUpdateSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").optional(),
  content: z.any().optional(), // Tiptap JSON content
  excerpt: z.string().optional(),
  featuredImage: z.string().optional(),
  categoryId: z.string().uuid("Invalid category ID").optional(),
  tagIds: z.array(z.string().uuid("Invalid tag ID")).optional(),
  published: z.boolean().optional(),
});

// GET - Fetch a specific article
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser({ withFullUser: true });

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Authentication required" },
        { status: 401 }
      );
    }

    const article = await prisma.article.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        tags: true,
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Check authorization - only the author or admin can access an unpublished article
    const isAuthorized = await authorizeResourceAction(
      user,
      article.authorId,
      "crud:own-news"
    );

    if (!isAuthorized && !article.published) {
      return NextResponse.json(
        {
          error: "Forbidden: You don't have permission to access this article",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ data: article });
  } catch (error) {
    console.error("Error fetching article:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT - Update an article
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser({ withFullUser: true });

    const authResult = await checkAuthorization(
      {
        cookies: {
          get: (name: string) => {
            const cookie = request.cookies.get(name);
            return typeof cookie === "string" ? cookie : cookie?.value;
          },
        },
      },
      {
        requiredRoles: ["admin", "journalist"],
        requiredPermissions: ["crud:own-news"],
      }
    );

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: `Unauthorized: ${authResult.error}` },
        { status: authResult.error === "Authentication required" ? 401 : 403 }
      );
    }

    // Fetch the article to check ownership
    const article = await prisma.article.findUnique({
      where: { id: params.id },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Check authorization - journalist can only edit their own articles
    const isAuthorized = await authorizeResourceAction(
      user,
      article.authorId,
      "crud:own-news"
    );

    if (!isAuthorized) {
      return NextResponse.json(
        {
          error: "Forbidden: You don't have permission to update this article",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validationResult = articleUpdateSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.format() },
        { status: 400 }
      );
    }

    const {
      title,
      content,
      excerpt,
      featuredImage,
      categoryId,
      tagIds,
      published,
    } = validationResult.data;

    // Only update slug if title is being updated
    let slugUpdate = {};
    if (title) {
      let slug = slugify(title, { lower: true, strict: true });

      // Check if slug already exists and make it unique if needed
      const existingArticle = await prisma.article.findFirst({
        where: {
          slug,
          id: { not: params.id }, // Exclude current article
        },
      });

      if (existingArticle) {
        // Add a unique identifier to the slug
        slug = `${slug}-${Date.now().toString().slice(-6)}`;
      }

      slugUpdate = { slug };
    }

    // Handle publish status change
    let publishedAtUpdate = {};
    if (
      published !== undefined &&
      published !== article.published &&
      published
    ) {
      publishedAtUpdate = { publishedAt: new Date() };
    }

    // Prepare tag updates if provided
    const tagsUpdate = tagIds
      ? {
          tags: {
            set: [], // Clear existing tags
            connect: tagIds.map((id) => ({ id })),
          },
        }
      : {};

    // Update the article
    const updatedArticle = await prisma.article.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        ...slugUpdate,
        ...(content && { content }),
        ...(excerpt !== undefined && { excerpt }),
        ...(featuredImage !== undefined && { featuredImage }),
        ...(categoryId && { categoryId }),
        ...(published !== undefined && { published }),
        ...publishedAtUpdate,
        ...tagsUpdate,
      },
      include: {
        category: true,
        tags: true,
      },
    });

    return NextResponse.json({ data: updatedArticle });
  } catch (error) {
    console.error("Error updating article:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete an article
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser({ withFullUser: true });

    const authResult = await checkAuthorization(
      {
        cookies: {
          get: (name: string) => {
            const cookie = request.cookies.get(name);
            return typeof cookie === "string" ? cookie : cookie?.value;
          },
        },
      },
      {
        requiredRoles: ["admin", "journalist"],
        requiredPermissions: ["crud:own-news"],
      }
    );

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: `Unauthorized: ${authResult.error}` },
        { status: authResult.error === "Authentication required" ? 401 : 403 }
      );
    }

    // Fetch the article to check ownership
    const article = await prisma.article.findUnique({
      where: { id: params.id },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // Check authorization - journalist can only delete their own articles
    const isAuthorized = await authorizeResourceAction(
      user,
      article.authorId,
      "crud:own-news"
    );

    if (!isAuthorized) {
      return NextResponse.json(
        {
          error: "Forbidden: You don't have permission to delete this article",
        },
        { status: 403 }
      );
    }

    // Delete the article
    await prisma.article.delete({
      where: { id: params.id },
    });

    return NextResponse.json(
      { message: "Article deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting article:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
