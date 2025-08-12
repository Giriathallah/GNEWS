import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/getCurrentUser"; // Asumsi path ini benar

export async function GET() {
  try {
    const user = await getCurrentUser();

    // Pastikan pengguna login dan memiliki peran 'journalist'
    if (!user || user.role !== "journalist") {
      return NextResponse.json(
        { message: "Unauthorized: Access restricted to journalists" },
        { status: 403 }
      );
    }

    const journalistId = user.id;

    // Total Articles created by this journalist (all, published + draft)
    const totalArticlesByJournalist = await prisma.article.count({
      where: {
        authorId: journalistId,
      },
    });

    // Total Published Articles by this journalist
    const totalPublishedArticlesByJournalist = await prisma.article.count({
      where: {
        authorId: journalistId,
        published: true,
      },
    });

    // Total Draft Articles by this journalist
    const totalDraftArticlesByJournalist = await prisma.article.count({
      where: {
        authorId: journalistId,
        published: false,
      },
    });

    // New Comments on articles by this journalist (in the last 24 hours)
    const newCommentsOnMyArticles = await prisma.comment.count({
      where: {
        article: {
          authorId: journalistId,
        },
        createdAt: {
          gte: new Date(new Date().setDate(new Date().getDate() - 1)),
        },
      },
    });

    // Recent Articles created by this journalist (e.g., 4 most recent, published or draft)
    const recentArticlesByJournalist = await prisma.article.findMany({
      where: {
        authorId: journalistId,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        title: true,
        slug: true,
        createdAt: true,
        published: true, // Include published status for context
      },
      take: 4,
    });

    return NextResponse.json({
      totalArticles: totalArticlesByJournalist, // Total articles by this journalist
      totalPublishedArticles: totalPublishedArticlesByJournalist, // New metric
      totalDraftArticles: totalDraftArticlesByJournalist, // New metric
      newComments: newCommentsOnMyArticles, // Comments on *this journalist's* articles
      recentArticles: recentArticlesByJournalist, // Recent articles *by this journalist*
    });
  } catch (error) {
    console.error("Error fetching journalist dashboard summary:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
