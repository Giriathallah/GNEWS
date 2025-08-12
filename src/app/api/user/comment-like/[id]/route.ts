// app/api/user/comment-like/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import prisma from "@/lib/prisma";
import { hasPermission } from "@/lib/auth/permissions/rbac";

interface RouteParams {
  params: {
    id: string;
  };
}

// POST - Like a comment
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Get current user
    const user = await getCurrentUser({
      withFullUser: true,
      redirectIfNotFound: false,
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    // Check permission
    if (!hasPermission(user.role, "comment:news")) {
      return NextResponse.json(
        { success: false, error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    // Validate comment exists
    const comment = await prisma.comment.findUnique({
      where: { id: id },
      select: { id: true },
    });

    if (!comment) {
      return NextResponse.json(
        { success: false, error: "Comment not found" },
        { status: 404 }
      );
    }

    // Check if already liked
    const existingLike = await prisma.commentLike.findUnique({
      where: {
        userId_commentId: {
          userId: user.id,
          commentId: id,
        },
      },
    });

    if (existingLike) {
      return NextResponse.json(
        { success: false, error: "Already liked this comment" },
        { status: 400 }
      );
    }

    // Create like
    await prisma.commentLike.create({
      data: {
        userId: user.id,
        commentId: id,
      },
    });

    // Get updated likes count
    const likesCount = await prisma.commentLike.count({
      where: { commentId: id },
    });

    return NextResponse.json({
      success: true,
      data: {
        isLiked: true,
        likesCount,
      },
    });
  } catch (error) {
    console.error("Error liking comment:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Unlike a comment
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Get current user
    const user = await getCurrentUser({
      withFullUser: true,
      redirectIfNotFound: false,
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    // Check permission
    if (!hasPermission(user.role, "comment:news")) {
      return NextResponse.json(
        { success: false, error: "Insufficient permissions" },
        { status: 403 }
      );
    }

    // Find and delete the like
    const existingLike = await prisma.commentLike.findUnique({
      where: {
        userId_commentId: {
          userId: user.id,
          commentId: id,
        },
      },
    });

    if (!existingLike) {
      return NextResponse.json(
        { success: false, error: "Like not found" },
        { status: 404 }
      );
    }

    await prisma.commentLike.delete({
      where: {
        id: existingLike.id,
      },
    });

    // Get updated likes count
    const likesCount = await prisma.commentLike.count({
      where: { commentId: id },
    });

    return NextResponse.json({
      success: true,
      data: {
        isLiked: false,
        likesCount,
      },
    });
  } catch (error) {
    console.error("Error unliking comment:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
