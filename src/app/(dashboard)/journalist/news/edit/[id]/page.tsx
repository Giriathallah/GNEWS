"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import {
  ArticleFormValues,
  Category,
  Tag,
} from "@/components/dashboard/articleForm";
import ArticleForm from "@/components/dashboard/articleForm";

// const ArticleForm = dynamic(
//   () => import("@/components/dashboard/articleForm"),
//   {
//     ssr: false,
//     loading: () => <ArticleForm.LoadingSkeleton />,
//   }
// );

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const articleId = params.id as string;

  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [initialData, setInitialData] = useState<ArticleFormValues | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!articleId) return;

      try {
        setIsLoading(true);

        const [articleRes, categoriesRes, tagsRes] = await Promise.all([
          fetch(`/api/articles/${articleId}`),
          fetch("/api/categories"),
          fetch("/api/tags"),
        ]);

        if (!articleRes.ok) {
          if (articleRes.status === 404) {
            toast.error("Article not found");
            router.push("/journalist/news");
            return;
          }
          throw new Error("Failed to fetch article data");
        }

        const articleData = await articleRes.json();
        const categoriesData = await categoriesRes.json();
        const tagsData = await tagsRes.json();

        setCategories(categoriesData || []);
        setTags(tagsData || []);

        const formattedInitialData: ArticleFormValues = {
          title: articleData.data.title,
          content: articleData.data.content,
          excerpt: articleData.data.excerpt || "",
          featuredImage: articleData.data.featuredImage || "",
          categoryId: articleData.data.categoryId,
          tagIds: articleData.data.tags.map((tag: Tag) => tag.id),
          published: articleData.data.published,
        };
        setInitialData(formattedInitialData);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load article data");
        router.push("/journalist/news");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [articleId, router]);

  const onSubmit = async (values: ArticleFormValues) => {
    try {
      const response = await fetch(`/api/articles/${articleId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update article");
      }

      toast.success("Article updated successfully");
      router.push("/journalist/news");
    } catch (error) {
      console.error("Error updating article:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update article"
      );
    }
  };

  if (isLoading || !initialData) {
    return <ArticleForm.LoadingSkeleton />;
  }

  return (
    <ArticleForm
      mode="edit"
      initialData={initialData}
      categories={categories}
      tags={tags}
      onSubmit={onSubmit}
    />
  );
}
