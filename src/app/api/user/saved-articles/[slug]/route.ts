// app/api/user/article/[slug]/save/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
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

    const { slug } = params;

    // Find the article
    const article = await prisma.article.findUnique({
      where: { slug },
      select: { id: true, title: true },
    });

    if (!article) {
      return NextResponse.json(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    // Check if already saved
    const existingSave = await prisma.savedArticle.findUnique({
      where: {
        userId_articleId: {
          userId: user.id,
          articleId: article.id,
        },
      },
    });

    if (existingSave) {
      return NextResponse.json(
        { success: false, error: "Article already saved" },
        { status: 400 }
      );
    }

    // Save the article
    await prisma.savedArticle.create({
      data: {
        userId: user.id,
        articleId: article.id,
      },
    });

    // Get updated saves count
    const savesCount = await prisma.savedArticle.count({
      where: { articleId: article.id },
    });

    return NextResponse.json({
      success: true,
      data: {
        isSaved: true,
        savesCount,
        message: "Article saved successfully",
      },
    });
  } catch (error) {
    console.error("Error saving article:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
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

    const { slug } = await params;

    // Find the article
    const article = await prisma.article.findUnique({
      where: { slug },
      select: { id: true, title: true },
    });

    if (!article) {
      return NextResponse.json(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    // Find and delete the save
    const savedArticle = await prisma.savedArticle.findUnique({
      where: {
        userId_articleId: {
          userId: user.id,
          articleId: article.id,
        },
      },
    });

    if (!savedArticle) {
      return NextResponse.json(
        { success: false, error: "Article not saved" },
        { status: 400 }
      );
    }

    await prisma.savedArticle.delete({
      where: {
        id: savedArticle.id,
      },
    });

    // Get updated saves count
    const savesCount = await prisma.savedArticle.count({
      where: { articleId: article.id },
    });

    return NextResponse.json({
      success: true,
      data: {
        isSaved: false,
        savesCount,
        message: "Article unsaved successfully",
      },
    });
  } catch (error) {
    console.error("Error unsaving article:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Check if article is saved (GET method)
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const user = await getCurrentUser({
      withFullUser: true,
      redirectIfNotFound: false,
    });

    if (!user) {
      return NextResponse.json({
        success: true,
        data: {
          isSaved: false,
          savesCount: 0,
        },
      });
    }

    const { slug } = await params;

    // Find the article
    const article = await prisma.article.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!article) {
      return NextResponse.json(
        { success: false, error: "Article not found" },
        { status: 404 }
      );
    }

    // Check if saved
    const savedArticle = await prisma.savedArticle.findUnique({
      where: {
        userId_articleId: {
          userId: user.id,
          articleId: article.id,
        },
      },
    });

    // Get total saves count
    const savesCount = await prisma.savedArticle.count({
      where: { articleId: article.id },
    });

    return NextResponse.json({
      success: true,
      data: {
        isSaved: !!savedArticle,
        savesCount,
      },
    });
  } catch (error) {
    console.error("Error checking saved article:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
