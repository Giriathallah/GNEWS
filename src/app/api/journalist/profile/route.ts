import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import prisma from "@/lib/prisma";
import { hasPermission } from "@/lib/auth/permissions/rbac";
import {
  generateSalt,
  comparePasswords,
  hashPassword,
} from "@/lib/auth/passwordHasher";

// Skema tetap terpisah
const profileUpdateSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter.").optional(),
  avatarUrl: z.string().url("Format URL tidak valid.").optional(),
});

const passwordUpdateSchema = z.object({
  oldPassword: z.string().min(1, "Password lama harus diisi."),
  password: z.string().min(8, "Password baru minimal 8 karakter."),
});

// Tidak perlu z.union lagi

export async function PATCH(req: Request) {
  try {
    const sessionUser = await getCurrentUser({ withFullUser: true });
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    let updatedUser;

    // **PERUBAHAN UTAMA: Periksa tipe pembaruan berdasarkan keberadaan field**
    if ("password" in body || "oldPassword" in body) {
      // --- Logika Ganti Password ---

      // Validasi terhadap skema password
      const validation = passwordUpdateSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json(
          { error: "Input tidak valid.", details: validation.error.flatten() },
          { status: 400 }
        );
      }

      if (!hasPermission(sessionUser.role, "change:own-password")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const userFromDb = await prisma.user.findUnique({
        where: { id: sessionUser.id },
        select: { password: true, salt: true },
      });

      if (!userFromDb || !userFromDb.password || !userFromDb.salt) {
        return NextResponse.json(
          { error: "Akun tidak memiliki password (mungkin login via OAuth)." },
          { status: 400 }
        );
      }

      const isOldPasswordValid = await comparePasswords({
        password: validation.data.oldPassword,
        salt: userFromDb.salt,
        hashedPassword: userFromDb.password,
      });

      if (!isOldPasswordValid) {
        return NextResponse.json(
          { error: "Password lama salah." },
          { status: 400 }
        );
      }

      const newSalt = generateSalt();
      const newHashedPassword = await hashPassword(
        validation.data.password,
        newSalt
      );

      updatedUser = await prisma.user.update({
        where: { id: sessionUser.id },
        data: {
          password: newHashedPassword,
          salt: newSalt,
        },
      });

      console.log("Password updated successfully for user:", sessionUser.id);
    } else {
      // --- Logika Edit Profil ---

      // Validasi terhadap skema profil
      const validation = profileUpdateSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json(
          { error: "Input tidak valid.", details: validation.error.flatten() },
          { status: 400 }
        );
      }

      if (!hasPermission(sessionUser.role, "edit:own-profile")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      // Filter out keys with undefined values to prevent errors
      const dataToUpdate = Object.fromEntries(
        Object.entries(validation.data).filter(
          ([, value]) => value !== undefined
        )
      );

      if (Object.keys(dataToUpdate).length === 0) {
        return NextResponse.json(
          { error: "Tidak ada data untuk diubah." },
          { status: 400 }
        );
      }

      updatedUser = await prisma.user.update({
        where: { id: sessionUser.id },
        data: dataToUpdate,
      });
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, salt, ...userWithoutSensitiveData } = updatedUser;
    return NextResponse.json(userWithoutSensitiveData, { status: 200 });
  } catch (error) {
    console.error("[PROFILE_PATCH_ERROR]", error);
    // Tambahkan detail error jika dalam mode development
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.flatten() },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
