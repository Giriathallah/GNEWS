"use client";
import React, { useState, useEffect } from "react";
import {
  Eye,
  Calendar,
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Send,
  Copy,
  BookmarkPlus,
  ArrowRight,
  Facebook,
  Twitter,
  Instagram,
  MessageSquare,
  Link,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/user/navbar";
import Footer from "@/components/user/footer";
// import ShareSaveActions from "@/components/user/shareAndSave";
import ShareSaveActions from "@/components/user/shareAndSaveCopy";

export default function ArticleDetailPage() {
  const [isSaved, setIsSaved] = useState(false);
  const [likes, setLikes] = useState(128);
  const [dislikes, setDislikes] = useState(5);
  const [userReaction, setUserReaction] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState([
    {
      id: 1,
      user: "Ahmad Rizki",
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
      content:
        "Artikel yang sangat informatif! Terima kasih atas analisisnya yang mendalam.",
      time: "2 jam lalu",
      likes: 12,
      replies: [],
    },
    {
      id: 2,
      user: "Sari Indah",
      avatar:
        "https://images.unsplash.com/photo-1494790108755-2616b332446c?w=40&h=40&fit=crop&crop=face",
      content:
        "Data yang disajikan sangat akurat. Semoga kebijakan ini benar-benar efektif.",
      time: "4 jam lalu",
      likes: 8,
      replies: [
        {
          id: 3,
          user: "Budi Santoso",
          avatar:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
          content: "Setuju! Implementasinya yang perlu diperhatikan.",
          time: "3 jam lalu",
          likes: 3,
        },
      ],
    },
  ]);
  const pathname = usePathname();
  const fullUrl = `https://portalberitamu.com${pathname}`;

  // Sample article data
  const article = {
    id: 1,
    title:
      "Pemerintah Umumkan Kebijakan Ekonomi Baru untuk Mendorong Pertumbuhan Nasional",
    excerpt:
      "Kebijakan ekonomi terbaru yang diumumkan pemerintah diharapkan dapat meningkatkan daya beli masyarakat dan menarik investasi asing untuk mendorong pertumbuhan ekonomi nasional yang berkelanjutan.",
    category: "Politik",
    publishedAt: "23 Mei 2025, 14:30 WIB",
    author: {
      name: "John Doe",
      avatar:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face",
      bio: "Senior Political Correspondent",
    },
    featuredImage:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=600&fit=crop",
    views: 1245,
    readTime: "8 menit",
    tags: ["Ekonomi", "Kebijakan", "Pemerintah", "Investasi", "Pertumbuhan"],
    content: `
      <p>Pemerintah Indonesia secara resmi mengumumkan serangkaian kebijakan ekonomi baru yang dirancang untuk memperkuat fondasi perekonomian nasional dan meningkatkan daya saing di kancah global. Kebijakan ini merupakan respons terhadap dinamika ekonomi dunia yang terus berubah serta upaya untuk mencapai target pertumbuhan ekonomi 5,2% pada tahun ini.</p>

      <h3>Poin-Poin Utama Kebijakan</h3>
      <p>Menteri Koordinator Bidang Perekonomian menyampaikan bahwa kebijakan ini mencakup beberapa aspek fundamental, antara lain reformasi struktural di sektor perpajakan, insentif untuk industri manufaktur, dan program khusus untuk mendukung UMKM.</p>

      <p>"Kami berkomitmen untuk menciptakan ekosistem ekonomi yang kondusif bagi semua pelaku usaha, mulai dari skala mikro hingga korporasi besar," ujar Menteri dalam konferensi pers di Jakarta.</p>

      <h3>Dampak Terhadap Masyarakat</h3>
      <p>Kebijakan ini diproyeksikan akan memberikan dampak positif bagi daya beli masyarakat melalui berbagai program bantuan dan subsidi yang lebih tepat sasaran. Selain itu, penciptaan lapangan kerja baru diharapkan dapat mencapai 2 juta posisi dalam 2 tahun ke depan.</p>
        <br/>
      <p>Program pelatihan keterampilan dan sertifikasi profesi juga menjadi bagian integral dari kebijakan ini, dengan tujuan meningkatkan kualitas sumber daya manusia Indonesia agar mampu bersaing di era digital.</p>

      <h3>Respon Pelaku Ekonomi</h3>
      <p>Berbagai asosiasi bisnis dan pelaku ekonomi memberikan respons positif terhadap kebijakan ini. Ketua Kamar Dagang dan Industri Indonesia menyatakan bahwa langkah pemerintah ini sangat tepat waktu dan dapat menjadi momentum untuk memperkuat ekonomi domestik.</p>

      <p>Namun, beberapa ekonom juga mengingatkan pentingnya implementasi yang konsisten dan monitoring yang ketat untuk memastikan kebijakan ini dapat mencapai target yang diharapkan.</p>

      <h3>Implementasi dan Timeline</h3>
      <p>Kebijakan ini akan mulai diimplementasikan secara bertahap mulai bulan depan, dengan fokus awal pada sektor-sektor prioritas seperti infrastruktur, teknologi, dan pariwisata. Pemerintah juga akan melibatkan seluruh stakeholder terkait untuk memastikan sinergi dalam pelaksanaannya.</p>

      <p>Dengan kebijakan ini, Indonesia diharapkan dapat mempertahankan momentum pertumbuhan ekonomi yang positif dan menjadi salah satu kekuatan ekonomi terpenting di kawasan Asia Tenggara.</p>

        <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam sunt officiis earum mollitia, explicabo eum a nemo iure iste consectetur magni, laboriosam officia, eos quae. Cumque, ad ullam laudantium dignissimos adipisci labore praesentium sit incidunt voluptatem cum iusto unde aperiam autem officiis voluptas obcaecati ipsum optio temporibus, rerum soluta iste. Perferendis cum autem totam ea reiciendis, quis ab nisi animi cumque reprehenderit est commodi eaque velit dolor et eum quo vel suscipit perspiciatis sequi molestias labore sit voluptates. Qui aperiam cum architecto tempora nulla, dignissimos voluptatum optio excepturi ea, doloremque rem odio velit alias aliquam sit, consequatur at nostrum provident!</p>
    `,
  };

  // Latest articles
  const latestArticles = [
    {
      id: 2,
      title: "Teknologi AI Revolusioner Ubah Industri Manufaktur",
      image:
        "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=300&h=200&fit=crop",
      category: "Teknologi",
      time: "1 jam lalu",
      views: "892",
    },
    {
      id: 3,
      title: "Tim Nasional Raih Prestasi Membanggakan",
      image:
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=300&h=200&fit=crop",
      category: "Olahraga",
      time: "3 jam lalu",
      views: "1.5K",
    },
    {
      id: 4,
      title: "Breakthrough Penelitian Kesehatan Terbaru",
      image:
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&h=200&fit=crop",
      category: "Kesehatan",
      time: "5 jam lalu",
      views: "743",
    },
    {
      id: 5,
      title: "Program Pendidikan Digital Diluncurkan",
      image:
        "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=300&h=200&fit=crop",
      category: "Pendidikan",
      time: "6 jam lalu",
      views: "634",
    },
  ];
  useEffect(() => {
    const handleCopy = (e: ClipboardEvent) => {
      const selection = window.getSelection();
      if (!selection) return;

      const text = selection.toString();
      if (!text) return;

      const attribution = `\n\n📌 Baca selengkapnya: "${article.title}" di ${fullUrl}`;
      const newText = text + attribution;

      e.preventDefault();
      e.clipboardData?.setData("text/plain", newText);
    };

    document.addEventListener("copy", handleCopy);
    return () => {
      document.removeEventListener("copy", handleCopy);
    };
  }, [article.title, fullUrl]);

  const handleReaction = (type) => {
    if (userReaction === type) {
      // Remove reaction
      if (type === "like") setLikes(likes - 1);
      if (type === "dislike") setDislikes(dislikes - 1);
      setUserReaction(null);
    } else {
      // Change reaction
      if (userReaction === "like") setLikes(likes - 1);
      if (userReaction === "dislike") setDislikes(dislikes - 1);

      if (type === "like") setLikes(likes + 1);
      if (type === "dislike") setDislikes(dislikes + 1);
      setUserReaction(type);
    }
  };

  const handleShare = (platform) => {
    const url = window.location.href;
    const title = article.title;

    switch (platform) {
      case "whatsapp":
        window.open(
          `https://wa.me/?text=${encodeURIComponent(title + " " + url)}`
        );
        break;
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(
            title
          )}&url=${encodeURIComponent(url)}`
        );
        break;
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            url
          )}`
        );
        break;
      case "instagram":
        // Instagram doesn't support direct sharing, copy to clipboard instead
        navigator.clipboard.writeText(url);
        alert("Link copied! Share it on Instagram");
        break;
      case "threads":
        window.open(
          `https://threads.net/intent/post?text=${encodeURIComponent(
            title + " " + url
          )}`
        );
        break;
      case "copy":
        navigator.clipboard.writeText(url);
        alert("Link berhasil disalin!");
        break;
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (newComment.trim()) {
      const comment = {
        id: Date.now(),
        user: "User Anonim",
        avatar:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop&crop=face",
        content: newComment,
        time: "Baru saja",
        likes: 0,
        replies: [],
      };
      setComments([comment, ...comments]);
      setNewComment("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation - Same as homepage */}
      {/* <Navbar /> */}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Article Content */}
          <div className="lg:col-span-3">
            <article className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Article Header */}
              <div className="p-8">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {article.category}
                  </span>
                  <span className="text-gray-500 text-sm">•</span>
                  <span className="text-gray-500 text-sm">
                    {article.readTime} baca
                  </span>
                </div>

                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                  {article.title}
                </h1>

                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                  {article.excerpt}
                </p>

                <div className="flex items-center justify-between border-b border-gray-200 pb-6">
                  <div className="flex items-center space-x-4">
                    <img
                      src={article.author.avatar}
                      alt={article.author.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">
                        {article.author.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {article.author.bio}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-sm text-gray-500 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span>{article.publishedAt}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Eye className="w-4 h-4" />
                      <span>{article.views} views</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Featured Image */}
              <div className="relative">
                <img
                  src={article.featuredImage}
                  alt={article.title}
                  className="w-full h-96 object-cover"
                />
              </div>

              {/* Article Body */}
              <div className="p-8">
                <div
                  className="prose prose-lg max-w-none text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />

                {/* Tags */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Tags:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-200 cursor-pointer transition-colors"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Article Reactions */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleReaction("like")}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                          userReaction === "like"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span>{likes}</span>
                      </button>
                      <button
                        onClick={() => handleReaction("dislike")}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                          userReaction === "dislike"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        <ThumbsDown className="w-4 h-4" />
                        <span>{dislikes}</span>
                      </button>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <MessageCircle className="w-4 h-4" />
                      <span>{comments.length} Komentar</span>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* Comments Section */}
            <div className="mt-8 bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                Komentar ({comments.length})
              </h3>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="mb-8">
                <div className="flex space-x-4">
                  <img
                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop&crop=face"
                    alt="Your avatar"
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Tulis komentar Anda..."
                      className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      rows="3"
                    />
                    <div className="flex justify-end mt-3">
                      <button
                        type="submit"
                        disabled={!newComment.trim()}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>Kirim</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-6">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="border-b border-gray-200 pb-6 last:border-b-0"
                  >
                    <div className="flex space-x-4">
                      <img
                        src={comment.avatar}
                        alt={comment.user}
                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold text-gray-900">
                            {comment.user}
                          </h4>
                          <span className="text-gray-500 text-sm">•</span>
                          <span className="text-gray-500 text-sm">
                            {comment.time}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-3">{comment.content}</p>
                        <div className="flex items-center space-x-4">
                          <button className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors">
                            <ThumbsUp className="w-4 h-4" />
                            <span>{comment.likes}</span>
                          </button>
                          <button className="text-gray-500 hover:text-blue-600 transition-colors">
                            Balas
                          </button>
                        </div>

                        {/* Replies */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="mt-4 ml-6 space-y-4">
                            {comment.replies.map((reply) => (
                              <div key={reply.id} className="flex space-x-3">
                                <img
                                  src={reply.avatar}
                                  alt={reply.user}
                                  className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                                />
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <h5 className="font-medium text-gray-900 text-sm">
                                      {reply.user}
                                    </h5>
                                    <span className="text-gray-500 text-xs">
                                      •
                                    </span>
                                    <span className="text-gray-500 text-xs">
                                      {reply.time}
                                    </span>
                                  </div>
                                  <p className="text-gray-700 text-sm mb-2">
                                    {reply.content}
                                  </p>
                                  <button className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors text-xs">
                                    <ThumbsUp className="w-3 h-3" />
                                    <span>{reply.likes}</span>
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Sticky Social Share */}
            <div className="sticky top-24 space-y-6">
              {/* Share & Save Actions */}
              <ShareSaveActions
                isSaved={isSaved}
                onToggleSave={() => setIsSaved(!isSaved)}
                onShare={handleShare}
              />

              {/* Related Articles */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-4">
                  Artikel Terkait
                </h4>
                <div className="space-y-4">
                  {latestArticles.map((relatedArticle) => (
                    <div
                      key={relatedArticle.id}
                      className="group cursor-pointer"
                    >
                      <div className="flex space-x-3">
                        <img
                          src={relatedArticle.image}
                          alt={relatedArticle.title}
                          className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                            {relatedArticle.title}
                          </h5>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="text-xs text-blue-600 font-medium">
                              {relatedArticle.category}
                            </span>
                            <span className="text-xs text-gray-500">•</span>
                            <span className="text-xs text-gray-500">
                              {relatedArticle.time}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1 mt-1">
                            <Eye className="w-3 h-3 text-gray-400" />
                            <span className="text-xs text-gray-500">
                              {relatedArticle.views}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button className="w-full mt-6 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 rounded-lg transition-colors flex items-center justify-center space-x-2">
                  <span>Lihat Semua</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Newsletter Signup */}
              <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                <h4 className="font-semibold mb-2">Dapatkan Update Terbaru</h4>
                <p className="text-blue-100 text-sm mb-4">
                  Berlangganan newsletter untuk mendapatkan berita terkini
                  langsung di email Anda.
                </p>
                <form className="space-y-3">
                  <input
                    type="email"
                    placeholder="Email Anda"
                    className="w-full px-4 py-3 rounded-lg text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-300 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full bg-white text-blue-600 font-medium py-3 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    Berlangganan
                  </button>
                </form>
              </div>

              {/* Popular Tags */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-4">
                  Tag Populer
                </h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Politik",
                    "Ekonomi",
                    "COVID-19",
                    "Teknologi",
                    "Olahraga",
                    "Kesehatan",
                    "Pendidikan",
                    "Lingkungan",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="bg-gray-100 hover:bg-blue-100 hover:text-blue-700 text-gray-600 px-3 py-1 rounded-full text-sm cursor-pointer transition-colors"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
