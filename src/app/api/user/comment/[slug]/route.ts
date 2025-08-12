// app/api/user/comment/[slug]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getUserFromSession } from "@/lib/auth/session";
import { cookies } from "next/headers";

import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { hasPermission } from "@/lib/auth/permissions/rbac";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{
    slug: string;
  }>;
}

// GET: Fetch comments for an article
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Verify article exists
    const article = await prisma.article.findUnique({
      where: { slug, published: true },
      select: { id: true },
    });

    if (!article) {
      return NextResponse.json(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    // Fetch comments with replies and likes count
    const comments = await prisma.comment.findMany({
      where: {
        articleId: article.id,
        parentId: null, // Only top-level comments
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
        replies: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
            _count: {
              select: {
                likes: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
        _count: {
          select: {
            likes: true,
            replies: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    });

    const totalComments = await prisma.comment.count({
      where: {
        articleId: article.id,
        parentId: null,
      },
    });

    const user = await getUserFromSession(await cookies());
    const userId = user?.id;

    // Get user's likes for current comments and replies
    let userLikes: string[] = [];
    if (userId) {
      const allCommentIds = comments.flatMap((comment) => [
        comment.id,
        ...comment.replies.map((reply) => reply.id),
      ]);

      const likes = await prisma.commentLike.findMany({
        where: {
          userId,
          commentId: { in: allCommentIds },
        },
        select: { commentId: true },
      });

      userLikes = likes.map((like) => like.commentId);
    }

    // Format response with user like status
    const formattedComments = comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      user: comment.user,
      likesCount: comment._count.likes,
      repliesCount: comment._count.replies,
      isLikedByUser: userLikes.includes(comment.id),
      replies: comment.replies.map((reply) => ({
        id: reply.id,
        content: reply.content,
        createdAt: reply.createdAt,
        updatedAt: reply.updatedAt,
        user: reply.user,
        likesCount: reply._count.likes,
        isLikedByUser: userLikes.includes(reply.id),
      })),
    }));

    return NextResponse.json({
      success: true,
      data: {
        comments: formattedComments,
        pagination: {
          page,
          limit,
          total: totalComments,
          totalPages: Math.ceil(totalComments / limit),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST: Create a new comment or reply
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { slug } = await params;
    const body = await request.json();
    const { content, parentId } = body;

    // Validate input
    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Content is required" },
        { status: 400 }
      );
    }

    if (content.length > 1000) {
      return NextResponse.json(
        { success: false, error: "Content too long (max 1000 characters)" },
        { status: 400 }
      );
    }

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
        { success: false, error: "Insufficient permissions to comment" },
        { status: 403 }
      );
    }

    // Find article by slug
    const article = await prisma.article.findUnique({
      where: {
        slug: slug,
        published: true,
      },
      select: { id: true },
    });

    if (!article) {
      return NextResponse.json(
        { success: false, error: "Article not found or not published" },
        { status: 404 }
      );
    }

    // If replying to a comment, validate parent exists
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: {
          id: parentId,
          articleId: article.id,
        },
        select: { id: true },
      });

      if (!parentComment) {
        return NextResponse.json(
          { success: false, error: "Parent comment not found" },
          { status: 404 }
        );
      }
    }

    // Create comment
    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        userId: user.id,
        articleId: article.id,
        parentId: parentId || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
        likes: true,
        replies: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
            likes: true,
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    // Format response
    const formattedComment = {
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString(),
      user: comment.user,
      likesCount: comment.likes.length,
      repliesCount: comment.replies.length,
      isLikedByUser: comment.likes.some((like) => like.userId === user.id),
      replies: comment.replies.map((reply) => ({
        id: reply.id,
        content: reply.content,
        createdAt: reply.createdAt.toISOString(),
        updatedAt: reply.updatedAt.toISOString(),
        user: reply.user,
        likesCount: reply.likes.length,
        isLikedByUser: reply.likes.some((like) => like.userId === user.id),
      })),
    };

    return NextResponse.json({
      success: true,
      data: formattedComment,
    });
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// export async function POST(request: NextRequest, { params }: RouteParams) {
//   try {
//     const user = await getUserFromSession(await cookies());
//     if (!user?.id) {
//       return NextResponse.json(
//         { success: false, error: "Authentication required" },
//         { status: 401 }
//       );
//     }

//     const { slug } = await params;
//     const body = await request.json();
//     const { content, parentId } = body;

//     if (!content?.trim()) {
//       return NextResponse.json(
//         { success: false, error: "Content is required" },
//         { status: 400 }
//       );
//     }

//     // Verify article exists
//     const article = await prisma.article.findUnique({
//       where: { slug, published: true },
//       select: { id: true },
//     });

//     if (!article) {
//       return NextResponse.json(
//         { success: false, error: "Article not found" },
//         { status: 404 }
//       );
//     }

//     if (parentId) {
//       const parentComment = await prisma.comment.findFirst({
//         where: {
//           id: parentId,
//           articleId: article.id,
//         },
//       });

//       if (!parentComment) {
//         return NextResponse.json(
//           { success: false, error: "Parent comment not found" },
//           { status: 404 }
//         );
//       }
//     }

//     // Create the comment
//     const comment = await prisma.comment.create({
//       data: {
//         content: content.trim(),
//         articleId: article.id,
//         userId: user.id,
//         parentId: parentId || null,
//       },
//       include: {
//         user: {
//           select: {
//             id: true,
//             name: true,
//             avatarUrl: true,
//           },
//         },
//         _count: {
//           select: {
//             likes: true,
//             replies: true,
//           },
//         },
//       },
//     });

//     const formattedComment = {
//       id: comment.id,
//       content: comment.content,
//       createdAt: comment.createdAt,
//       updatedAt: comment.updatedAt,
//       user: comment.user,
//       likesCount: comment._count.likes,
//       repliesCount: comment._count.replies,
//       isLikedByUser: false,
//       replies: [],
//     };

//     return NextResponse.json(
//       {
//         success: true,
//         data: formattedComment,
//       },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("Error creating comment:", error);
//     return NextResponse.json(
//       { success: false, error: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }
