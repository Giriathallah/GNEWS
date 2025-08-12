"use client";

import { Toaster } from "@/components/ui/sonner";
import Navbar from "@/components/user/navbar";

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="bg-background">
      <Navbar />
      {children}
      <Toaster />
    </div>
  );
}
