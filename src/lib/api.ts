import { Article, User, Category, Tag, UserRole } from "@/generated/prisma";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface ArticleFilters {
  search?: string;
  status?: "all" | "published" | "draft";
  featured?: "all" | "featured" | "regular";
  categoryId?: string;
  authorId?: string;
}

export interface ArticleWithDetails extends Article {
  author: Pick<User, "id" | "name" | "email">;
  category: Pick<Category, "id" | "name" | "slug">;
  tags: Pick<Tag, "id" | "name" | "slug">[];
  _count?: {
    comments: number;
    savedBy: number;
  };
}

export interface ArticlesResponse {
  articles: ArticleWithDetails[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: ArticleFilters;
}
