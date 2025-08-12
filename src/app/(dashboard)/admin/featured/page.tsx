// app/admin/news/page.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, PlusCircle, Newspaper, Edit, Star } from "lucide-react";
import { toast } from "sonner";

interface Article {
  id: string;
  title: string;
  slug: string;
  featuredImage: string | null;
  publishedAt: string | null;
  isFeatured: boolean;
  published: boolean;
  author: {
    name: string;
  };
  category: {
    name: string;
  };
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterFeatured, setFilterFeatured] = useState<boolean | null>(null); // null: all, true: featured, false: not featured

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/admin/articles?search=${searchTerm}&isFeatured=${filterFeatured}`
      );
      const data: ApiResponse<Article[]> = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to fetch articles");
      }
      setArticles(data.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
      toast.error(
        "Gagal memuat artikel: " +
          (err instanceof Error ? err.message : "Terjadi kesalahan.")
      );
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filterFeatured]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleToggleFeatured = async (
    articleId: string,
    currentStatus: boolean
  ) => {
    try {
      const response = await fetch("/api/admin/featured-news", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ articleId, isFeatured: !currentStatus }),
      });

      const data: ApiResponse<any> = await response.json();

      if (!data.success) {
        toast.error(data.error || "Gagal mengubah status unggulan.");
        return;
      }

      toast.success(
        `Artikel berhasil ${
          !currentStatus ? "diunggulkan" : "dibatalkan unggulan"
        }.`
      );
      // Perbarui state secara optimistik atau re-fetch data
      setArticles((prevArticles) =>
        prevArticles.map((article) =>
          article.id === articleId
            ? { ...article, isFeatured: !currentStatus }
            : article
        )
      );
    } catch (err) {
      console.error("Error toggling featured status:", err);
      toast.error("Terjadi kesalahan saat mengubah status unggulan.");
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (value: string) => {
    if (value === "featured") {
      setFilterFeatured(true);
    } else if (value === "not-featured") {
      setFilterFeatured(false);
    } else {
      setFilterFeatured(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-200px)] bg-background text-foreground">
        <Loader2 className="mr-2 h-8 w-8 animate-spin text-primary" />
        <span className="text-xl">Memuat daftar artikel...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] bg-background text-destructive">
        <p className="text-xl font-semibold mb-4">Terjadi Kesalahan:</p>
        <p className="text-muted-foreground">{error}</p>
        <Button onClick={fetchArticles} className="mt-6">
          Coba Lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8 bg-background text-foreground">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <Newspaper className="w-8 h-8 text-primary" />
          Manajemen Artikel
        </h1>
        <Button asChild className="group">
          <Link href="/admin/news/new" className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span>Tambah Artikel Baru</span>
          </Link>
        </Button>
      </div>

      <div className="mb-6 flex flex-col md:flex-row gap-4 md:items-center">
        <Input
          placeholder="Cari artikel berdasarkan judul..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="max-w-md bg-card text-foreground border-border focus-visible:ring-ring"
        />
        <div className="flex items-center gap-2">
          <Label htmlFor="filter-featured" className="text-foreground">
            Filter Unggulan:
          </Label>
          <select
            id="filter-featured"
            value={
              filterFeatured === true
                ? "featured"
                : filterFeatured === false
                ? "not-featured"
                : "all"
            }
            onChange={(e) => handleFilterChange(e.target.value)}
            className="p-2 border border-border rounded-md bg-card text-foreground focus:ring-ring focus:border-primary"
          >
            <option value="all">Semua</option>
            <option value="featured">Hanya Unggulan</option>
            <option value="not-featured">Bukan Unggulan</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border border-border shadow-sm">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-muted">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Judul
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Kategori
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Penulis
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Tanggal Publikasi
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Status Publikasi
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Unggulan
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border text-foreground">
            {articles.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-4 text-center text-muted-foreground"
                >
                  Tidak ada artikel yang ditemukan.
                </td>
              </tr>
            ) : (
              articles.map((article) => (
                <tr
                  key={article.id}
                  className="hover:bg-accent/50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {article.featuredImage && (
                        <img
                          src={article.featuredImage}
                          alt={article.title}
                          className="h-10 w-10 rounded-md object-cover mr-4 flex-shrink-0"
                        />
                      )}
                      <div className="text-sm font-medium text-foreground">
                        <Link
                          href={`/admin/news/edit/${article.slug}`}
                          className="hover:text-primary transition-colors"
                        >
                          {article.title}
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                    <Badge
                      variant="secondary"
                      className="bg-secondary text-secondary-foreground"
                    >
                      {article.category.name}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                    {article.author.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                    {article.publishedAt
                      ? format(new Date(article.publishedAt), "dd MMM yyyy", {
                          locale: idLocale,
                        })
                      : "Belum Dipublikasikan"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <Badge
                      variant={article.published ? "default" : "outline"}
                      className={
                        article.published
                          ? "bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground"
                      }
                    >
                      {article.published ? "Terpublikasi" : "Draf"}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <Switch
                        id={`featured-switch-${article.id}`}
                        checked={article.isFeatured}
                        onCheckedChange={() =>
                          handleToggleFeatured(article.id, article.isFeatured)
                        }
                        disabled={!article.published} // Hanya bisa di-featured jika sudah dipublikasikan
                        aria-label={`Toggle featured status for ${article.title}`}
                      />
                      <Label
                        htmlFor={`featured-switch-${article.id}`}
                        className="sr-only"
                      >
                        {article.isFeatured ? "Unggulan" : "Bukan Unggulan"}
                      </Label>
                      {article.isFeatured && (
                        <Star className="h-4 w-4 text-primary fill-primary" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Button variant="ghost" size="sm" asChild>
                      <Link
                        href={`/admin/news/edit/${article.slug}`}
                        className="text-primary hover:bg-primary/10"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
