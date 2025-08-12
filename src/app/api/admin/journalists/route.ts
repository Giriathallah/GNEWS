import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateSalt, hashPassword } from "@/lib/auth/passwordHasher";
import { checkAuthorization } from "@/lib/auth/permissions/serverSidePermission";
import { z } from "zod";

const createJournalistSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// GET all journalists
export async function GET(request: NextRequest) {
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

    const journalists = await prisma.user.findMany({
      where: { role: "journalist" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: {
          select: {
            articles: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedJournalists = journalists.map((journalist) => ({
      id: journalist.id,
      name: journalist.name,
      email: journalist.email,
      articleCount: journalist._count.articles,
      createdAt: journalist.createdAt.toISOString(),
    }));

    return NextResponse.json(formattedJournalists);
  } catch (error) {
    console.error("Error fetching journalists:", error);
    return NextResponse.json(
      { error: "Failed to fetch journalists" },
      { status: 500 }
    );
  }
}

// add new journalist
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
        requiredRoles: ["admin"],
      }
    );

    if (!authResult.authorized) {
      return NextResponse.json(
        { error: `Unauthorized: ${authResult.error}` },
        { status: authResult.error === "Authentication required" ? 401 : 403 }
      );
    }

    const data = await request.json();

    const validationResult = createJournalistSchema.safeParse(data);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Invalid data provided",
          details: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    // Check if email is already in use
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 }
      );
    }

    // Create journalist account
    const salt = generateSalt();
    const hashedPassword = await hashPassword(data.password, salt);

    const newJournalist = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        salt: salt,
        role: "journalist",
        emailVerified: new Date(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        message: "Journalist created successfully",
        journalist: {
          id: newJournalist.id,
          name: newJournalist.name,
          email: newJournalist.email,
          createdAt: newJournalist.createdAt.toISOString(),
          articleCount: 0,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating journalist:", error);
    return NextResponse.json(
      { error: "Failed to create journalist account" },
      { status: 500 }
    );
  }
}
