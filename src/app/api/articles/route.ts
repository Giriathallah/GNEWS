import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import slugify from "slugify";
import prisma from "@/lib/prisma";
import { hasPermission } from "@/lib/auth/permissions/rbac";
import { checkAuthorization } from "@/lib/auth/permissions/serverSidePermission";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

const articleSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  content: z.any(),
  excerpt: z.string().optional(),
  featuredImage: z.string().optional(),
  categoryId: z.string().uuid("Invalid category ID"),
  tagIds: z.array(z.string().uuid("Invalid tag ID")),
  published: z.boolean().optional().default(false),
});

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser({ withFullUser: true });

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Authentication required" },
        { status: 401 }
      );
    }

    if (!hasPermission(user.role, "crud:own-news")) {
      return NextResponse.json(
        { error: "Forbidden: Insufficient permissions" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const published = searchParams.get("published");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const filter: { authorId: string; published?: boolean } = {
      authorId: user.id,
    };
    if (published !== null) {
      filter.published = published === "true";
    }

    const [articles, totalCount] = await Promise.all([
      prisma.article.findMany({
        where: filter,
        include: {
          category: true,
          tags: true,
        },
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.article.count({ where: filter }),
    ]);

    return NextResponse.json({
      data: articles,
      pagination: {
        total: totalCount,
        page,
        limit,
        pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching articles:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Create a new article
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const validationResult = articleSchema.safeParse(body);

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

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized: Authentication required" },
        { status: 401 }
      );
    }

    let slug = slugify(title, { lower: true, strict: true });

    const existingArticle = await prisma.article.findUnique({
      where: { slug },
    });

    if (existingArticle) {
      slug = `${slug}-${Date.now().toString().slice(-6)}`;
    }

    const article = await prisma.article.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        published,
        publishedAt: published ? new Date() : null,
        authorId: user.id,
        categoryId,
        tags: {
          connect: tagIds.map((id) => ({ id })),
        },
      },
      include: {
        category: true,
        tags: true,
      },
    });

    return NextResponse.json({ data: article }, { status: 201 });
  } catch (error) {
    console.error("Error creating article:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
