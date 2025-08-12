import { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./signUpForm";

export const metadata: Metadata = {
  title: "Daftar Akun - GNews",
  description: "Buat akun baru untuk mulai menjelajahi berita di GNews.",
};

export default function SignUpPage() {
  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center mx-auto overflow-y-scroll">
      <div className="mx-auto px-4 flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Selamat Datang di <span className="bg-">G</span>News
          </h1>
          <p className="text-sm text-muted-foreground">
            Masukkan data kamu untuk membuat akun di GNews
          </p>
        </div>
        <SignUpForm />
        <p className="px-8 text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link
            href="/sign-in"
            className="underline underline-offset-4 hover:text-primary"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
