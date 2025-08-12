// app/auth/error/page.tsx
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const message =
    searchParams.get("message") || "Terjadi kesalahan saat verifikasi.";

  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center mx-auto">
      <div className="mx-auto px-4 flex w-full flex-col justify-center space-y-6 sm:w-[350px] text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Oops, Terjadi Kesalahan!
        </h1>
        <p className="text-sm text-red-500">{message}</p>
        <Link
          href="/sign-up"
          className="underline underline-offset-4 hover:text-primary"
        >
          Coba Daftar Kembali
        </Link>
      </div>
    </div>
  );
}
