// components/ArticleCard.tsx
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Clock, User, MessageCircle, Bookmark, Folder } from "lucide-react";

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

interface ArticleCardProps {
  article: Article;
  showCategory?: boolean;
  showTags?: boolean;
  maxTags?: number;
  className?: string;
}

export default function ArticleCard({
  article,
  showCategory = true,
  showTags = true,
  maxTags = 3,
  className = "",
}: ArticleCardProps) {
  return (
    <article
      className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden group ${className}`}
    >
      {/* Featured Image */}
      <div className="relative h-48 overflow-hidden">
        {article.featuredImage ? (
          <Image
            src={article.featuredImage}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <Folder className="w-12 h-12 text-gray-400" />
          </div>
        )}

        {/* Category Badge */}
        {showCategory && (
          <div className="absolute top-3 left-3">
            <Link
              href={`/category/${article.category.slug}`}
              className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              {article.category.name}
            </Link>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Title */}
        <Link href={`/news/${article.slug}`}>
          <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {article.title}
          </h2>
        </Link>

        {/* Excerpt */}
        {article.excerpt && (
          <p className="text-gray-600 mb-4 line-clamp-3">{article.excerpt}</p>
        )}

        {/* Tags */}
        {showTags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {article.tags.slice(0, maxTags).map((tag) => (
              <Link
                key={tag.id}
                href={`/tags/${tag.slug}`}
                className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-sm hover:bg-gray-200 transition-colors"
              >
                #{tag.name}
              </Link>
            ))}
            {article.tags.length > maxTags && (
              <span className="text-gray-500 text-sm">
                +{article.tags.length - maxTags} more
              </span>
            )}
          </div>
        )}

        {/* Meta Info */}
        <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-4">
          <div className="flex items-center space-x-4">
            {/* Author */}
            <div className="flex items-center">
              {article.author.avatarUrl ? (
                <Image
                  src={article.author.avatarUrl}
                  alt={article.author.name}
                  width={20}
                  height={20}
                  className="rounded-full mr-2"
                />
              ) : (
                <User className="w-4 h-4 mr-2" />
              )}
              <span>{article.author.name}</span>
            </div>

            {/* Published Date */}
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              <span>
                {format(new Date(article.publishedAt), "MMM dd, yyyy")}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Comments Count */}
            <div className="flex items-center">
              <MessageCircle className="w-4 h-4 mr-1" />
              <span>{article._count.comments}</span>
            </div>

            {/* Saves Count */}
            <div className="flex items-center">
              <Bookmark className="w-4 h-4 mr-1" />
              <span>{article._count.savedBy}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
