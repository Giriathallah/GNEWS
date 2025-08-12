// app/api/dashboard/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { checkAuthorization } from "@/lib/auth/permissions/serverSidePermission"; // Pastikan path ini benar
import { UserRole } from "@/generated/prisma"; // Pastikan path ini benar

export async function GET(request: Request) {
  // Lakukan otorisasi terlebih dahulu
  const authorizationResult = await checkAuthorization(request, {
    requiredRoles: [UserRole.admin],
  });

  if (!authorizationResult.authorized) {
    return NextResponse.json(
      { error: authorizationResult.error || "Unauthorized" },
      {
        status:
          authorizationResult.error === "Authentication required" ? 401 : 403,
      }
    );
  }

  try {
    // Fetch total articles (hanya artikel yang dipublikasikan)
    const totalArticles = await prisma.article.count({
      where: {
        published: true,
      },
    });

    // Fetch active journalists (pengguna dengan peran 'journalist')
    const activeJournalists = await prisma.user.count({
      where: {
        role: "journalist",
      },
    });

    // Fetch new comments (misalnya, yang dibuat dalam 7 hari terakhir)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const newComments = await prisma.comment.count({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
    });

    // Fetch recent articles (5 artikel terbaru yang dipublikasikan)
    const recentArticles = await prisma.article.findMany({
      where: {
        published: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        slug: true,
      },
      take: 5,
    });

    // Fetch active journalists' names and initials
    const journalistUsers = await prisma.user.findMany({
      where: {
        role: "journalist",
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
      take: 4,
    });

    const activeJournalistNames = journalistUsers.map((user) => user.name);

    return NextResponse.json({
      totalArticles,
      activeJournalists,
      newComments,
      recentArticles,
      activeJournalistNames,
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
