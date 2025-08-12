// app/auth/verification-success/page.tsx
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verifikasi Berhasil - GNews",
  description: "Email Anda telah berhasil diverifikasi.",
};

export default function VerificationSuccessPage() {
  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center mx-auto">
      <div className="mx-auto px-4 flex w-full flex-col justify-center space-y-6 sm:w-[350px] text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Verifikasi Email Berhasil!
        </h1>
        <p className="text-sm text-muted-foreground">
          Email Anda telah berhasil diverifikasi. Anda sekarang bisa masuk.
        </p>
        <Link
          href="/sign-in"
          className="underline underline-offset-4 hover:text-primary"
        >
          Kembali ke Halaman Masuk
        </Link>
      </div>
    </div>
  );
}
