import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { checkAuthorization } from "@/lib/auth/permissions/serverSidePermission";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
        requiredRoles: ["admin"],
      }
    );

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: `Unauthorized: ${authResult.error}` },
        { status: authResult.error === "Authentication required" ? 401 : 403 }
      );
    }

    const id = params.id;

    // Get journalist details
    const journalist = await prisma.user.findUnique({
      where: { id, role: "journalist" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        articles: {
          select: {
            id: true,
            title: true,
            createdAt: true,
            published: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!journalist) {
      return NextResponse.json(
        { error: "Journalist not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: journalist.id,
      name: journalist.name,
      email: journalist.email,
      createdAt: journalist.createdAt.toISOString(),
      articleCount: journalist.articles.length,
      articles: journalist.articles.map((article) => ({
        id: article.id,
        title: article.title,
        createdAt: article.createdAt.toISOString(),
        published: article.published,
      })),
    });
  } catch (error) {
    console.error("Error fetching journalist details:", error);
    return NextResponse.json(
      { error: "Failed to fetch journalist details" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if the current user is authorized (admin only)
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
        requiredRoles: ["admin"],
      }
    );

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: `Unauthorized: ${authResult.error}` },
        { status: authResult.error === "Authentication required" ? 401 : 403 }
      );
    }

    const id = params.id;

    // Ensure the account we're deleting is actually a journalist
    const user = await prisma.user.findUnique({
      where: { id },
      select: { role: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.role !== "journalist") {
      return NextResponse.json(
        { error: "Cannot delete a non-journalist account via this endpoint" },
        { status: 400 }
      );
    }

    // Delete the journalist account
    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Journalist deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting journalist:", error);
    return NextResponse.json(
      { error: "Failed to delete journalist account" },
      { status: 500 }
    );
  }
}
