// components/user/newsCard.tsx
import { Bookmark, Clock, Eye, Share2, Star } from "lucide-react";
import Link from "next/link";

type News = {
  id: number;
  title: string;
  image: string;
  category: string;
  time: string;
  author: string;
  views: string;
  excerpt?: string;
  featured?: boolean;
  slug: string; // Add slug to the News type
};

interface NewsCardProps {
  news: News;
  featured?: boolean;
  size?: "default" | "large" | "medium";
}

export default function NewsCard({
  news,
  featured = false,
  size = "default",
}: NewsCardProps) {
  return (
    <Link href={`/news/${news.slug}`} passHref>
      <div
        className={`group cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${
          size === "large" ? "h-80" : size === "medium" ? "h-64" : "h-48"
        }`}
      >
        <div className="relative overflow-hidden rounded-xl bg-card shadow-sm border border-border h-full hover:shadow-md transition-shadow">
          <div
            className={`relative ${
              size === "large" ? "h-48" : size === "medium" ? "h-40" : "h-32"
            } overflow-hidden`}
          >
            <img
              src={news.image}
              alt={news.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute top-3 left-3">
              <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-medium">
                {news.category}
              </span>
            </div>
            {featured && (
              <div className="absolute top-3 right-3">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="flex space-x-2">
                <button
                  className="p-2 bg-accent/20 backdrop-blur-sm rounded-full hover:bg-accent/30 transition-colors"
                  onClick={(e) => e.preventDefault()}
                >
                  <Share2 className="w-4 h-4 text-accent-foreground" />
                </button>
                <button
                  className="p-2 bg-accent/20 backdrop-blur-sm rounded-full hover:bg-accent/30 transition-colors"
                  onClick={(e) => e.preventDefault()}
                >
                  <Bookmark className="w-4 h-4 text-accent-foreground" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-4">
            <h3
              className={`font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors ${
                size === "large" ? "text-lg" : "text-base"
              }`}
            >
              {news.title}
            </h3>
            {news.excerpt && size === "large" && (
              <p className="text-muted-foreground text-sm mt-2 line-clamp-2">
                {news.excerpt}
              </p>
            )}
            <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{news.time}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Eye className="w-3 h-3" />
                  <span>{news.views}</span>
                </div>
              </div>
              <span className="text-foreground font-medium">{news.author}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
