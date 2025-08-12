"use client";

import { useState, useEffect } from "react";
import ArticleForm from "@/components/dashboard/articleForm";
import {
  ArticleFormValues,
  Tag,
  Category,
} from "@/components/dashboard/articleForm";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function CreateArticlePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        const [categoriesRes, tagsRes] = await Promise.all([
          fetch("/api/categories", {
            signal: controller.signal,
          }),
          fetch("/api/tags", {
            signal: controller.signal,
          }),
        ]);

        clearTimeout(timeoutId);

        if (!categoriesRes.ok || !tagsRes.ok) {
          throw new Error("Failed to fetch form data");
        }

        const [categoriesData, tagsData] = await Promise.all([
          categoriesRes.json(),
          tagsRes.json(),
        ]);

        setCategories(categoriesData);
        setTags(tagsData);
      } catch (error) {
        console.error("Fetch error:", error);
        toast.error(
          error instanceof Error ? error.message : "Failed to load form data"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (values: ArticleFormValues) => {
    try {
      // Replace with actual API call
      const response = await fetch("/api/articles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) throw new Error("Failed to create article");

      toast.success("Article created successfully");
      router.push("/journalist/news");
    } catch (error) {
      toast.error(error.message || "Failed to create article");
    }
  };

  if (isLoading) {
    return <ArticleForm.LoadingSkeleton />;
  }

  return (
    <ArticleForm
      mode="create"
      categories={categories}
      tags={tags}
      onSubmit={handleSubmit}
    />
  );
}
