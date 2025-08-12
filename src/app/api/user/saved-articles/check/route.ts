import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const articleId = searchParams.get("articleId");

    if (!userId || !articleId) {
      return NextResponse.json(
        { success: false, error: "User ID and Article ID are required" },
        { status: 400 }
      );
    }

    const savedArticle = await prisma.savedArticle.findUnique({
      where: {
        userId_articleId: {
          userId,
          articleId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        isSaved: !!savedArticle,
        savedArticleId: savedArticle?.id || null,
      },
    });
  } catch (error) {
    console.error("Error checking saved status:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
