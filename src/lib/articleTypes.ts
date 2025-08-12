/* eslint-disable @typescript-eslint/no-explicit-any */
// types/index.ts
export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ArticleFormValues {
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  featuredImage: string | null;
  published: boolean;
  isFeatured?: boolean;
  categoryId: string;
  tagIds: string[];
}

export interface CloudinaryUploadResult {
  info: {
    secure_url: string;
    public_id: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  featuredImage: string | null;
  isFeatured: boolean;
  published: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
  categoryId: string;
  category?: Category;
  tags?: Tag[];
}
