// app/api/admin/tags/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import slugify from "slugify";
import { checkAuthorization } from "@/lib/auth/permissions/serverSidePermission";

// GET /api/admin/tags/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
    const tag = await prisma.tag.findUnique({
      where: { id },
    });

    if (!tag) {
      return NextResponse.json({ error: "Tag not found" }, { status: 404 });
    }

    return NextResponse.json(tag);
  } catch (error) {
    console.error("Error fetching tag:", error);
    return NextResponse.json({ error: "Failed to fetch tag" }, { status: 500 });
  }
}

// PUT /api/admin/tags/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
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
        requiredPermissions: ["manage:tags"],
      }
    );

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: `Unauthorized: ${authResult.error}` },
        { status: authResult.error === "Authentication required" ? 401 : 403 }
      );
    }

    const { name } = await request.json();

    if (!name || typeof name !== "string") {
      return NextResponse.json(
        { error: "Tag name is required" },
        { status: 400 }
      );
    }

    const slug = slugify(name, { lower: true });

    const existingTag = await prisma.tag.findFirst({
      where: {
        OR: [{ name }, { slug }],
        NOT: { id },
      },
    });

    if (existingTag) {
      return NextResponse.json(
        { error: "Tag with this name already exists" },
        { status: 409 }
      );
    }

    const updatedTag = await prisma.tag.update({
      where: { id },
      data: {
        name,
        slug,
      },
    });

    return NextResponse.json(updatedTag);
  } catch (error) {
    console.error("Error updating tag:", error);
    return NextResponse.json(
      { error: "Failed to update tag" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/tags/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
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
        requiredPermissions: ["manage:tags"],
      }
    );

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: `Unauthorized: ${authResult.error}` },
        { status: authResult.error === "Authentication required" ? 401 : 403 }
      );
    }

    const articlesWithTag = await prisma.article.findMany({
      where: {
        tags: {
          some: { id },
        },
      },
      select: { id: true },
    });

    if (articlesWithTag.length > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete tag: ${articlesWithTag.length} articles are using this tag`,
        },
        { status: 400 }
      );
    }

    await prisma.tag.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Tag deleted successfully" });
  } catch (error) {
    console.error("Error deleting tag:", error);
    return NextResponse.json(
      { error: "Failed to delete tag" },
      { status: 500 }
    );
  }
}
