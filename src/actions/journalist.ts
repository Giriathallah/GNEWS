"use server";

import { z } from "zod";
import prisma from "@/lib/prisma";
import { generateSalt, hashPassword } from "@/lib/auth/passwordHasher";
import { checkAuthorization } from "@/lib/auth/permissions/serverSidePermission";
import { revalidatePath } from "next/cache";

const createJournalistSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function createJournalist(data: {
  name: string;
  email: string;
  password: string;
}) {
  // Check if the current user is authorized (admin only)
  const { authorized, error } = await checkAuthorization(
    { cookies: { get: () => undefined } }, // Just passing minimal required interface
    { requiredRoles: ["admin"] }
  );

  if (!authorized) {
    return error || "Unauthorized. Only admins can create journalist accounts";
  }

  // Validate input data
  const validationResult = createJournalistSchema.safeParse(data);
  if (!validationResult.success) {
    return "Invalid data provided";
  }

  try {
    // Check if email is already in use
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return "Email already in use";
    }

    // Create journalist account
    const salt = generateSalt();
    const hashedPassword = await hashPassword(data.password, salt);

    await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        salt: salt,
        role: "journalist",
      },
    });

    revalidatePath("/admin/journalists");
    return true;
  } catch (error) {
    console.error("Error creating journalist:", error);
    return "Failed to create journalist account";
  }
}

export async function deleteJournalist(id: string) {
  // Check if the current user is authorized (admin only)
  const { authorized, error } = await checkAuthorization(
    { cookies: { get: () => undefined } },
    { requiredRoles: ["admin"] }
  );

  if (!authorized) {
    throw new Error(
      error || "Unauthorized. Only admins can delete journalist accounts"
    );
  }

  try {
    // Ensure the account we're deleting is actually a journalist
    const user = await prisma.user.findUnique({
      where: { id },
      select: { role: true },
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (user.role !== "journalist") {
      throw new Error(
        "Cannot delete a non-journalist account via this endpoint"
      );
    }

    // Delete the journalist account
    await prisma.user.delete({
      where: { id },
    });

    revalidatePath("/admin/journalists");
    return true;
  } catch (error) {
    console.error("Error deleting journalist:", error);
    throw error;
  }
}

export async function getJournalists() {
  // Check if the current user is authorized (admin only)
  const { authorized, error } = await checkAuthorization(
    { cookies: { get: () => undefined } },
    { requiredRoles: ["admin"] }
  );

  if (!authorized) {
    throw new Error(
      error || "Unauthorized. Only admins can view journalist accounts"
    );
  }

  try {
    // Get all journalists with article counts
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

    return journalists.map((journalist) => ({
      id: journalist.id,
      name: journalist.name,
      email: journalist.email,
      articleCount: journalist._count.articles,
      createdAt: journalist.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("Error fetching journalists:", error);
    throw error;
  }
}
