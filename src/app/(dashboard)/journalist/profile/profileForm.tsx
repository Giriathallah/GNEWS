"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { useState } from "react";
import { CldUploadWidget, CldImage } from "next-cloudinary";
import { Camera, X } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Tipe props disesuaikan dengan data yang dilempar dari Server Component
type UserProfile = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: "admin" | "journalist" | "user";
};

// Skema validasi untuk profil
const profileSchema = z.object({
  name: z.string().min(3, { message: "Nama minimal 3 karakter." }),
  avatarUrl: z
    .string()
    .url({ message: "URL avatar tidak valid." })
    .or(z.literal("")),
});

// Skema validasi untuk password
const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, { message: "Password lama harus diisi." }),
    password: z
      .string()
      .min(8, { message: "Password baru minimal 8 karakter." }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.oldPassword !== data.password, {
    message: "Password baru tidak boleh sama dengan password lama.",
    path: ["password"],
  });

export function ProfileForm({ user }: { user: UserProfile }) {
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name || "",
      avatarUrl: user.avatarUrl || "",
    },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      oldPassword: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Handle upload success
  const handleUploadSuccess = (result: any) => {
    const uploadedUrl = result.info.secure_url;
    setAvatarUrl(uploadedUrl);
    profileForm.setValue("avatarUrl", uploadedUrl);
    toast.success("Avatar berhasil diupload!");
  };

  // Handle remove avatar
  const handleRemoveAvatar = () => {
    setAvatarUrl("");
    profileForm.setValue("avatarUrl", "");
  };

  async function onProfileSubmit(values: z.infer<typeof profileSchema>) {
    const response = await fetch("/api/journalist/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      toast.success("Profil berhasil diperbarui!");
    } else {
      const errorData = await response.json();
      toast.error("Gagal memperbarui profil.", {
        description: errorData.error || "Terjadi kesalahan.",
      });
    }
  }

  async function onPasswordSubmit(values: z.infer<typeof passwordSchema>) {
    const response = await fetch("/api/journalist/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      // Kirim oldPassword dan password baru
      body: JSON.stringify({
        oldPassword: values.oldPassword,
        password: values.password,
      }),
    });

    if (response.ok) {
      toast.success("Password berhasil diganti!");
      passwordForm.reset();
    } else {
      const errorData = await response.json();
      toast.error("Gagal mengganti password.", {
        description: errorData.error || "Terjadi kesalahan.",
      });
    }
  }

  return (
    <Tabs defaultValue="profile" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="profile">Profil</TabsTrigger>
        <TabsTrigger value="password">Ganti Password</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>Edit Profil</CardTitle>
            <CardDescription>
              Ubah nama atau avatar Anda di sini.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...profileForm}>
              <form
                onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                className="space-y-6"
              >
                {/* Avatar Section */}
                <div className="space-y-4">
                  <FormLabel>Avatar</FormLabel>
                  <div className="flex items-center space-x-4">
                    {/* Avatar Preview */}
                    <div className="relative">
                      {avatarUrl ? (
                        <div className="relative">
                          <CldImage
                            src={avatarUrl}
                            alt="Avatar preview"
                            width={80}
                            height={80}
                            className="rounded-full object-cover"
                            crop="fill"
                            gravity="face"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={handleRemoveAvatar}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
                          <Camera className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Upload Widget */}
                    <CldUploadWidget
                      uploadPreset={
                        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
                      }
                      onSuccess={handleUploadSuccess}
                      options={{
                        maxFiles: 1,
                        resourceType: "image",
                        clientAllowedFormats: [
                          "jpg",
                          "jpeg",
                          "png",
                          "gif",
                          "webp",
                        ],
                        transformation: [
                          {
                            width: 400,
                            height: 400,
                            crop: "fill",
                            gravity: "face",
                            quality: "auto:best",
                          },
                        ],
                      }}
                    >
                      {({ open }) => (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => open()}
                          className="flex items-center space-x-2"
                        >
                          <Camera className="h-4 w-4" />
                          <span>Upload Avatar</span>
                        </Button>
                      )}
                    </CldUploadWidget>
                  </div>
                  <p className="text-sm text-gray-500">
                    Gunakan gambar persegi dengan ukuran minimal 400x400px untuk
                    hasil terbaik.
                  </p>
                </div>

                <FormField
                  control={profileForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama</FormLabel>
                      <FormControl>
                        <Input placeholder="Nama lengkap Anda" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Hidden field untuk avatarUrl */}
                <FormField
                  control={profileForm.control}
                  name="avatarUrl"
                  render={({ field }) => <Input type="hidden" {...field} />}
                />

                <Button
                  type="submit"
                  disabled={profileForm.formState.isSubmitting}
                >
                  {profileForm.formState.isSubmitting
                    ? "Menyimpan..."
                    : "Simpan Perubahan"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="password">
        <Card>
          <CardHeader>
            <CardTitle>Ganti Password</CardTitle>
            <CardDescription>
              Pastikan Anda menggunakan password yang kuat.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...passwordForm}>
              <form
                onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={passwordForm.control}
                  name="oldPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password Lama</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={passwordForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password Baru</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={passwordForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Konfirmasi Password Baru</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  disabled={passwordForm.formState.isSubmitting}
                >
                  {passwordForm.formState.isSubmitting
                    ? "Menyimpan..."
                    : "Ganti Password"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
