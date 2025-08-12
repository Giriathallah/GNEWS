"use client";
import { useState, useEffect } from "react";
import {
  Clock,
  TrendingUp,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import NewsCard from "@/components/user/newsCard";
import Footer from "@/components/user/footer";
import Link from "next/link";

export default function NewsPortalHomepage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // State for API data
  const [featuredArticles, setFeaturedArticles] = useState([]);
  const [latestNews, setLatestNews] = useState([]);
  const [politicsNews, setPoliticsNews] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState<
    { name: string; slug: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  // Fetch all data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch all data in parallel
        const [featuredRes, latestRes, politicsRes, trendingRes] =
          await Promise.all([
            fetch("/api/user/article/featured"),
            fetch("/api/user/article/latest"),
            fetch("/api/user/article/politics"),
            fetch("/api/tags/popular"),
          ]);

        const featuredData = await featuredRes.json();
        const latestData = await latestRes.json();
        const politicsData = await politicsRes.json();
        const trendingData = await trendingRes.json();

        if (featuredData.success) setFeaturedArticles(featuredData.data);
        if (latestData.success) setLatestNews(latestData.data);
        if (politicsData.success) setPoliticsNews(politicsData.data);
        if (trendingData.success) setTrendingTopics(trendingData.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Auto-slide functionality
  useEffect(() => {
    if (featuredArticles.length > 0) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % featuredArticles.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [featuredArticles]);

  // Filter news by category
  const getFilteredNews = () => {
    if (activeCategory === "Semua") return latestNews;
    return latestNews.filter((news) => news.category === activeCategory);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section - Featured Carousel */}
        {featuredArticles.length > 0 && (
          <section className="mb-12">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <div className="relative h-96 md:h-[500px]">
                <img
                  src={featuredArticles[currentSlide].image}
                  alt={featuredArticles[currentSlide].title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                <div className="absolute bottom-8 left-8 right-8 text-card-foreground">
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
                      {featuredArticles[currentSlide].category}
                    </span>
                    <div className="flex items-center space-x-1 text-sm opacity-80">
                      <Clock className="w-4 h-4" />
                      <span>
                        {new Date(
                          featuredArticles[currentSlide].publishedAt
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <h1 className="text-2xl md:text-4xl font-bold mb-4 leading-tight text-white">
                    {featuredArticles[currentSlide].title}
                  </h1>
                  <p className="text-lg opacity-90 mb-6 max-w-3xl text-white">
                    {featuredArticles[currentSlide].excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm">
                      <span>By {featuredArticles[currentSlide].author}</span>
                    </div>
                    <a
                      href={`/article/${featuredArticles[currentSlide].slug}`}
                      className="bg-card text-card-foreground px-6 py-3 rounded-lg font-medium hover:bg-accent transition-colors flex items-center space-x-2"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Navigation Arrows */}
                <button
                  onClick={() =>
                    setCurrentSlide(
                      currentSlide === 0
                        ? featuredArticles.length - 1
                        : currentSlide - 1
                    )
                  }
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-accent/20 backdrop-blur-sm text-accent-foreground p-2 rounded-full hover:bg-accent/30 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() =>
                    setCurrentSlide(
                      (currentSlide + 1) % featuredArticles.length
                    )
                  }
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-accent/20 backdrop-blur-sm text-accent-foreground p-2 rounded-full hover:bg-accent/30 transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                {/* Dots Indicator */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {featuredArticles.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        index === currentSlide
                          ? "bg-card-foreground"
                          : "bg-card-foreground/50"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Trending Topics */}
        <section className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-5 h-5 text-red-500" />
            <h2 className="text-xl font-bold text-foreground  ">
              Trending Topics
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {trendingTopics.map((topic, index) => (
              <Link
                href={`/tags/${topic.slug}`} // Use slug instead of name
                key={index}
                className="bg-red-50 text-red-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-red-100 cursor-pointer transition-colors"
              >
                #{topic.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Category Filter */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">
              Berita Terbaru
            </h2>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>Update setiap hari</span>
            </div>
          </div>

          {/* Latest News Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {getFilteredNews()
              .slice(0, 6)
              .map((news) => (
                <NewsCard key={news.id} news={news} size="medium" />
              ))}
          </div>
        </section>

        {/* Politics Section */}
        {politicsNews.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                Politik Terkini
              </h2>
              <a
                href="/category/politik"
                className="text-primary hover:text-primary/80 font-medium flex items-center space-x-1"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Featured Politics News */}
              <div className="lg:col-span-2">
                <NewsCard news={politicsNews[0]} featured={true} size="large" />
              </div>

              {/* Side Politics News */}
              <div className="space-y-6">
                {politicsNews.slice(1, 4).map((news) => (
                  <a
                    key={news.id}
                    href={`/article/${news.slug}`}
                    className="flex space-x-4 group cursor-pointer"
                  >
                    <div className="flex-shrink-0 w-24 h-20 rounded-lg overflow-hidden border border-border">
                      <img
                        src={news.image}
                        alt={news.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {news.title}
                      </h3>
                      <div className="flex items-center space-x-3 mt-2 text-xs text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>
                            {new Date(news.publishedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
