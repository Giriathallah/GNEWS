// /app/category/[slug]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Folder,
} from "lucide-react";
import ArticleCard from "@/components/user/articleCard";

interface Author {
  id: string;
  name: string;
  avatarUrl?: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
}

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  featuredImage?: string;
  publishedAt: string;
  author: Author;
  category: Category;
  tags: Tag[];
  _count: {
    comments: number;
    savedBy: number;
  };
}

interface CategoryData {
  id: string;
  name: string;
  slug: string;
}

interface PaginationData {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
}

interface ApiResponse {
  success: boolean;
  data: {
    category: CategoryData; // Fixed: changed from 'tag' to 'category'
    articles: Article[];
    pagination: PaginationData;
  };
  error?: string;
}

export default function CategoryArticlesPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const slug = params.slug as string;
  const currentPage = parseInt(searchParams.get("page") || "1");
  const sortBy = searchParams.get("sortBy") || "publishedAt";
  const sortOrder = searchParams.get("sortOrder") || "desc";

  const [data, setData] = useState<ApiResponse["data"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArticles = async (page: number = currentPage) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: page.toString(),
        sortBy,
        sortOrder,
        limit: "12",
      });

      const response = await fetch(`/api/user/category/${slug}?${params}`);
      const result: ApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to fetch articles");
      }

      if (!result.success) {
        throw new Error(result.error || "API returned unsuccessful response");
      }

      setData(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [slug, currentPage, sortBy, sortOrder]);

  const updateUrl = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    router.push(`/category/${slug}?${params.toString()}`); // Fixed: consistent routing
  };

  const handleSortChange = (
    newSortBy: string,
    newSortOrder: string = "desc"
  ) => {
    const params = new URLSearchParams(searchParams);
    params.set("sortBy", newSortBy);
    params.set("sortOrder", newSortOrder);
    params.set("page", "1");
    router.push(`/category/${slug}?${params.toString()}`);
  };

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse"
        >
          <div className="h-48 bg-gray-200"></div>
          <div className="p-6">
            <div className="h-6 bg-gray-200 rounded mb-3"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
            <div className="flex space-x-2 mb-4">
              <div className="h-6 bg-gray-200 rounded w-16"></div>
              <div className="h-6 bg-gray-200 rounded w-20"></div>
            </div>
            <div className="flex justify-between pt-4 border-t">
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const ErrorComponent = () => (
    <div className="text-center py-12">
      <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        Oops! Something went wrong
      </h2>
      <p className="text-gray-600 mb-6">{error}</p>
      <button
        onClick={() => fetchArticles()}
        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Try Again
      </button>
    </div>
  );

  const EmptyState = () => (
    <div className="text-center py-12">
      <Folder className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">
        No articles found
      </h2>
      <p className="text-gray-600">
        There are no published articles in this category yet.
      </p>
    </div>
  );

  if (error) {
    return <ErrorComponent />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        {loading ? (
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-64 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-48"></div>
          </div>
        ) : data ? (
          <>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {data.category.name}{" "}
            </h1>
            <p className="text-gray-600">
              {data.pagination.totalCount} article
              {data.pagination.totalCount !== 1 ? "s" : ""} found
            </p>
          </>
        ) : null}
      </div>

      {/* Sort Options */}
      {!loading && data && data.articles.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [newSortBy, newSortOrder] = e.target.value.split("-");
              handleSortChange(newSortBy, newSortOrder);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm"
          >
            <option value="publishedAt-desc">Latest First</option>
            <option value="publishedAt-asc">Oldest First</option>
            <option value="title-asc">Title A-Z</option>
            <option value="title-desc">Title Z-A</option>
          </select>
        </div>
      )}

      {loading && <LoadingSkeleton />}

      {/* Content */}
      {!loading && data && (
        <>
          {data.articles.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              {/* Articles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {data.articles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    showCategory={false} // Don't show category badge since we're already in category page
                    showTags={true}
                    maxTags={3}
                  />
                ))}
              </div>

              {data.pagination.totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2">
                  <button
                    onClick={() => updateUrl(currentPage - 1)}
                    disabled={!data.pagination.hasPrevPage}
                    className="flex items-center px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </button>

                  <div className="flex space-x-1">
                    {[...Array(data.pagination.totalPages)].map((_, i) => {
                      const pageNum = i + 1;
                      const isCurrentPage = pageNum === currentPage;

                      const showPage =
                        Math.abs(pageNum - currentPage) <= 2 ||
                        pageNum === 1 ||
                        pageNum === data.pagination.totalPages;

                      if (!showPage) {
                        if (
                          pageNum === currentPage - 3 ||
                          pageNum === currentPage + 3
                        ) {
                          return (
                            <span key={i} className="px-2 py-1 text-gray-500">
                              ...
                            </span>
                          );
                        }
                        return null;
                      }

                      return (
                        <button
                          key={i}
                          onClick={() => updateUrl(pageNum)}
                          className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                            isCurrentPage
                              ? "bg-blue-600 text-white"
                              : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => updateUrl(currentPage + 1)}
                    disabled={!data.pagination.hasNextPage}
                    className="flex items-center px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
