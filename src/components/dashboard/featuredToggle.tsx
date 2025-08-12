"use client";

import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useState } from "react";

export function FeaturedToggle({
  articleId,
  isFeatured,
  onToggle,
}: {
  articleId: string;
  isFeatured: boolean;
  onToggle: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/featured", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          articleId,
          isFeatured: !isFeatured,
        }),
      });

      if (response.ok) {
        toast.success(
          `Success: ${
            isFeatured
              ? "Article removed from featured"
              : "Article set as featured"
          }`
        );
        onToggle();
      } else {
        throw new Error("Failed to update featured status");
      }
    } catch (error) {
      toast.error(
        "Gagal memuat artikel: " +
          (error instanceof Error ? error.message : "Terjadi kesalahan.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Switch
      checked={isFeatured}
      onCheckedChange={handleToggle}
      disabled={loading}
      aria-label="Toggle featured"
    />
  );
}
