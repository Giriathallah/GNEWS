import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { ProfileForm } from "./profileForm";

export default async function ProfilePage() {
  const user = await getCurrentUser({ withFullUser: true });

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <main className="container mx-auto py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-3xl font-bold">Profil Saya</h1>
        <ProfileForm user={user} />
      </div>
    </main>
  );
}
