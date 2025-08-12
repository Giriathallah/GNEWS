"use server";

import prisma from "@/lib/prisma";
import { z } from "zod";
import { redirect } from "next/navigation";
import { signInSchema, signUpSchema } from "@/lib/schemas";
import {
  comparePasswords,
  hashPassword,
  generateSalt,
} from "@/lib/auth/passwordHasher";
import { cookies } from "next/headers";
import { createUserSession, removeUserFromSession } from "@/lib/auth/session";
import { OAuthProvider } from "@/generated/prisma";
import { getOAuthClient } from "@/lib/auth/oauth/base";

export async function signIn(unsafeData: z.infer<typeof signInSchema>) {
  const { success, data } = signInSchema.safeParse(unsafeData);

  if (!success) return "Unable to log you in";

  const user = await prisma.user.findUnique({
    where: { email: data.email },
    select: { id: true, email: true, password: true, salt: true, role: true },
  });

  if (!user || !user.password || !user.salt) {
    return "Unable to log you in";
  }

  const isCorrectPassword = await comparePasswords({
    hashedPassword: user.password,
    password: data.password,
    salt: user.salt,
  });

  if (!isCorrectPassword) return "Unable to log you in";

  await createUserSession(user, await cookies());
  redirect("/");
}

export async function signUp(unsafeData: z.infer<typeof signUpSchema>) {
  const { success, data } = signUpSchema.safeParse(unsafeData);

  if (!success) return "Unable to create your account";

  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) return "Email already in use";

  try {
    const salt = generateSalt();
    const hashedPassword = await hashPassword(data.password, salt);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        salt: salt,
        role: "user",
      },
      select: {
        id: true,
        role: true,
      },
    });

    await createUserSession(user, await cookies());
  } catch {
    return "Unable to create account";
  }

  redirect("/");
}

export async function logOut() {
  const cookieStore = await cookies();
  await removeUserFromSession(cookieStore);

  cookieStore.delete("oAuthState");
  cookieStore.delete("oAuthCodeVerifier");

  redirect("/");
}

export async function oAuthSignIn(provider: OAuthProvider) {
  const oAuthClient = getOAuthClient(provider);
  redirect(oAuthClient.createAuthUrl(await cookies()));
}
