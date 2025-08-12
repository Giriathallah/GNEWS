// app/api/admin/tags/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import slugify from "slugify";
import { checkAuthorization } from "@/lib/auth/permissions/serverSidePermission";

// GET handler for tags (public access)
export async function GET() {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error("Error fetching tags:", error);
    return NextResponse.json(
      { error: "Failed to fetch tags" },
      { status: 500 }
    );
  }
}

// POST handler (masih butuh admin)
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { name } = body;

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
      },
    });

    if (existingTag) {
      return NextResponse.json(
        { error: "Tag with this name already exists" },
        { status: 409 }
      );
    }

    const newTag = await prisma.tag.create({
      data: {
        name,
        slug,
      },
    });

    return NextResponse.json(newTag, { status: 201 });
  } catch (error) {
    console.error("Error creating tag:", error);
    return NextResponse.json(
      { error: "Failed to create tag" },
      { status: 500 }
    );
  }
}
