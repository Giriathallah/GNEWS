"use client";
import { useState, useEffect } from "react";
import {
  Menu,
  X,
  User,
  ChevronDown,
  Clock,
  Eye,
  TrendingUp,
  Star,
  ArrowRight,
  Search,
  Bell,
  Calendar,
  Share2,
  Bookmark,
  Play,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import NewsCard from "@/components/user/newsCard";
import Footer from "@/components/user/footer";

export default function NewsPortalHomepage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const mainNews = [
    {
      id: 1,
      title:
        "Pemerintah Umumkan Kebijakan Ekonomi Baru untuk Mendorong Pertumbuhan Nasional",
      image:
        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=600&fit=crop",
      category: "Politik",
      time: "2 jam lalu",
      author: "John Doe",
      views: "1.2K",
      excerpt:
        "Kebijakan baru ini diharapkan dapat meningkatkan daya beli masyarakat dan mendorong investasi asing masuk ke Indonesia.",
    },
    {
      id: 2,
      title: "Teknologi AI Terbaru Revolusioner Industri Manufaktur Indonesia",
      image:
        "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=600&fit=crop",
      category: "Teknologi",
      time: "3 jam lalu",
      author: "Jane Smith",
      views: "856",
      excerpt:
        "Implementasi AI dalam industri manufaktur diperkirakan akan meningkatkan efisiensi produksi hingga 40%.",
    },
    {
      id: 3,
      title:
        "Tim Nasional Indonesia Raih Kemenangan Gemilang di Ajang Internasional",
      image:
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
      category: "Olahraga",
      time: "4 jam lalu",
      author: "Mike Johnson",
      views: "2.1K",
      excerpt:
        "Prestasi membanggakan ini menjadi yang terbaik dalam 5 tahun terakhir untuk tim nasional Indonesia.",
    },
    {
      id: 4,
      title: "Breakthrough Medis Baru Ditemukan Peneliti Indonesia",
      image:
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop",
      category: "Kesehatan",
      time: "5 jam lalu",
      author: "Dr. Sarah",
      views: "743",
      excerpt:
        "Penemuan ini diharapkan dapat menjadi solusi untuk pengobatan penyakit langka yang selama ini sulit ditangani.",
    },
  ];

  const latestNews = [
    {
      id: 5,
      title: "Update Cuaca Ekstrem Minggu Ini",
      image:
        "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=400&h=300&fit=crop",
      category: "Cuaca",
      time: "1 jam lalu",
      author: "Weather Team",
      views: "523",
    },
    {
      id: 6,
      title: "Inovasi Startup Lokal Menarik Investor Asing",
      image:
        "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400&h=300&fit=crop",
      category: "Bisnis",
      time: "2 jam lalu",
      author: "Business Desk",
      views: "672",
    },
    {
      id: 7,
      title: "Festival Budaya Tradisional Sukses Digelar",
      image:
        "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=300&fit=crop",
      category: "Budaya",
      time: "3 jam lalu",
      author: "Culture Team",
      views: "445",
    },
    {
      id: 8,
      title: "Penelitian Universitas Terbarukan Energi",
      image:
        "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=400&h=300&fit=crop",
      category: "Pendidikan",
      time: "4 jam lalu",
      author: "Edu Desk",
      views: "389",
    },
    {
      id: 9,
      title: "Artis Lokal Raih Penghargaan Internasional",
      image:
        "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop",
      category: "Hiburan",
      time: "5 jam lalu",
      author: "Entertainment",
      views: "1.5K",
    },
    {
      id: 10,
      title: "Program Kesehatan Masyarakat Diluncurkan",
      image:
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=300&fit=crop",
      category: "Kesehatan",
      time: "6 jam lalu",
      author: "Health Team",
      views: "634",
    },
  ];

  const politicsNews = [
    {
      id: 11,
      title: "Sidang Paripurna DPR Bahas RUU Penting",
      image:
        "https://images.unsplash.com/photo-1577495508048-b635879837f1?w=400&h=300&fit=crop",
      category: "Politik",
      time: "1 jam lalu",
      author: "Politik Desk",
      views: "2.3K",
      featured: true,
    },
    {
      id: 12,
      title: "Menteri Ekonomi Kunjungi Daerah Terdampak",
      image:
        "https://images.unsplash.com/photo-1541872705-1f73c6400ec9?w=400&h=300&fit=crop",
      category: "Politik",
      time: "2 jam lalu",
      author: "Reporter A",
      views: "1.1K",
    },
    {
      id: 13,
      title: "Kebijakan Baru Pemerintah Daerah",
      image:
        "https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=400&h=300&fit=crop",
      category: "Politik",
      time: "3 jam lalu",
      author: "Reporter B",
      views: "897",
    },
    {
      id: 14,
      title: "Diskusi Panel Ahli Hukum Tata Negara",
      image:
        "https://images.unsplash.com/photo-1589578228447-e1a4e481c6c8?w=400&h=300&fit=crop",
      category: "Politik",
      time: "4 jam lalu",
      author: "Legal Team",
      views: "756",
    },
  ];

  const trendingTopics = [
    "Pemilu 2024",
    "Ekonomi Digital",
    "Energi Terbarukan",
    "Startup Indonesia",
    "Olimpiade Paris",
  ];

  // Auto-slide functionality
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % mainNews.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Filter news by category
  const getFilteredNews = () => {
    if (activeCategory === "Semua") return latestNews;
    return latestNews.filter((news) => news.category === activeCategory);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      {/* <Navbar /> */}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section - Featured Carousel */}
        <section className="mb-12">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl">
            <div className="relative h-96 md:h-[500px]">
              <img
                src={mainNews[currentSlide].image}
                alt={mainNews[currentSlide].title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

              <div className="absolute bottom-8 left-8 right-8 text-white">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="bg-blue-600 px-3 py-1 rounded-full text-sm font-medium">
                    {mainNews[currentSlide].category}
                  </span>
                  <div className="flex items-center space-x-1 text-sm opacity-80">
                    <Clock className="w-4 h-4" />
                    <span>{mainNews[currentSlide].time}</span>
                  </div>
                </div>
                <h1 className="text-2xl md:text-4xl font-bold mb-4 leading-tight">
                  {mainNews[currentSlide].title}
                </h1>
                <p className="text-lg opacity-90 mb-6 max-w-3xl">
                  {mainNews[currentSlide].excerpt}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm">
                    <span>By {mainNews[currentSlide].author}</span>
                    <div className="flex items-center space-x-1">
                      <Eye className="w-4 h-4" />
                      <span>{mainNews[currentSlide].views} views</span>
                    </div>
                  </div>
                  <button className="bg-white text-gray-900 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors flex items-center space-x-2">
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={() =>
                  setCurrentSlide(
                    currentSlide === 0 ? mainNews.length - 1 : currentSlide - 1
                  )
                }
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/30 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={() =>
                  setCurrentSlide((currentSlide + 1) % mainNews.length)
                }
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/30 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Dots Indicator */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {mainNews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentSlide ? "bg-white" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Trending Topics */}
        <section className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-5 h-5 text-red-500" />
            <h2 className="text-xl font-bold text-gray-900">Trending Topics</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {trendingTopics.map((topic, index) => (
              <span
                key={index}
                className="bg-red-50 text-red-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-red-100 cursor-pointer transition-colors"
              >
                #{topic}
              </span>
            ))}
          </div>
        </section>

        {/* Category Filter */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Berita Terbaru</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>Update setiap hari</span>
            </div>
          </div>

          {/* Latest News Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 ">
            {getFilteredNews()
              .slice(0, 6)
              .map((news) => (
                <NewsCard key={news.id} news={news} size="medium" />
              ))}
          </div>
        </section>

        {/* Politics Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Politik Terkini
            </h2>
            <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center space-x-1">
              <span>Lihat Semua</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Featured Politics News */}
            <div className="lg:col-span-2">
              <NewsCard news={politicsNews[0]} featured={true} size="large" />
            </div>

            {/* Side Politics News */}
            <div className="space-y-6">
              {politicsNews.slice(1, 4).map((news) => (
                <div
                  key={news.id}
                  className="flex space-x-4 group cursor-pointer"
                >
                  <div className="flex-shrink-0 w-24 h-20 rounded-lg overflow-hidden">
                    <img
                      src={news.image}
                      alt={news.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {news.title}
                    </h3>
                    <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{news.time}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Eye className="w-3 h-3" />
                        <span>{news.views}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Load More Button */}
        <div className="text-center">
          <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl">
            Muat Berita Lainnya
          </button>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
