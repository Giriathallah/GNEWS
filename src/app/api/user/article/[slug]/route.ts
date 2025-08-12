// app/api/user/article/[slug]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth/session";
import { cookies } from "next/headers";

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = await params;

    const article = await prisma.article.findUnique({
      where: {
        slug,
        published: true,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true,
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
        comments: {
          where: {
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
              take: 3, // Show only first 3 replies, rest can be loaded on demand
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
          take: 10, // Limit initial comments load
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
      return NextResponse.json(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    const user = await getUserFromSession(await cookies());
    const userId = user?.id;

    // Get user's likes for comments if authenticated
    let userLikes: string[] = [];
    if (userId) {
      const allCommentIds = article.comments.flatMap((comment) => [
        comment.id,
        ...comment.replies.map((reply) => reply.id),
      ]);

      if (allCommentIds.length > 0) {
        const likes = await prisma.commentLike.findMany({
          where: {
            userId,
            commentId: { in: allCommentIds },
          },
          select: { commentId: true },
        });

        userLikes = likes.map((like) => like.commentId);
      }
    }

    // Get related articles (same category, excluding current article)
    const relatedArticles = await prisma.article.findMany({
      where: {
        categoryId: article.categoryId,
        published: true,
        id: { not: article.id },
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
      orderBy: {
        publishedAt: "desc",
      },
      take: 4,
    });

    // Format the article data
    const formattedArticle = {
      id: article.id,
      title: article.title,
      slug: article.slug,
      content: article.content,
      excerpt: article.excerpt,
      featuredImage: article.featuredImage,
      isFeatured: article.isFeatured,
      publishedAt: article.publishedAt,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
      author: article.author,
      category: article.category,
      tags: article.tags,
      comments: article.comments.map((comment) => ({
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
      })),
      commentsCount: article._count.comments,
      savesCount: article._count.savedBy,
    };

    // Format related articles
    const formattedRelatedArticles = relatedArticles.map((relatedArticle) => ({
      id: relatedArticle.id,
      title: relatedArticle.title,
      slug: relatedArticle.slug,
      excerpt: relatedArticle.excerpt,
      featuredImage: relatedArticle.featuredImage,
      publishedAt: relatedArticle.publishedAt,
      author: relatedArticle.author,
      category: relatedArticle.category,
      commentsCount: relatedArticle._count.comments,
    }));

    return NextResponse.json({
      success: true,
      data: {
        article: formattedArticle,
        relatedArticles: formattedRelatedArticles,
      },
    });
  } catch (error) {
    console.error("Error fetching article:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
