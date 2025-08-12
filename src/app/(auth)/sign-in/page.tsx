import { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "./signInForm";

export const metadata: Metadata = {
  title: "Masuk - GNews",
  description: "Masuk ke akun GNews Anda",
};

export default function SignInPage() {
  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center mx-auto">
      <div className="mx-auto px-4 flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Selamat datang kembali di GNews
          </h1>
          <p className="text-sm text-muted-foreground">
            Masukkan email dan kata sandi Anda untuk masuk
          </p>
        </div>
        <SignInForm />
        <p className="px-8 text-center text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <Link
            href="/sign-up"
            className="underline underline-offset-4 hover:text-primary"
          >
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
