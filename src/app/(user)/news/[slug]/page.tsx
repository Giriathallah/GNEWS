"use client";
import React, { useState, useEffect } from "react";
import {
  Calendar,
  Eye,
  Send,
  Loader2,
  ArrowRight,
  Heart,
  Reply,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useParams, usePathname } from "next/navigation";
import { formatDistanceToNow, format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import Footer from "@/components/user/footer";
import ShareSaveActions from "@/components/user/shareAndSaveCopy";
import { toast } from "sonner";

interface Author {
  id: string;
  name: string;
  avatarUrl: string | null;
  role: string;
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

interface Reply {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  likesCount: number;
  isLikedByUser: boolean;
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  likesCount: number;
  repliesCount: number;
  isLikedByUser: boolean;
  replies: Reply[];
}

interface Article {
  id: string;
  title: string;
  slug: string;
  content: JSON; // JSON content from Prisma
  excerpt: string | null;
  featuredImage: string | null;
  isFeatured: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  author: Author;
  category: Category;
  tags: Tag[];
  comments: Comment[];
  commentsCount: number;
  savesCount: number;
}

interface RelatedArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImage: string | null;
  publishedAt: string;
  author: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  category: Category;
  commentsCount: number;
}

interface ApiResponse {
  success: boolean;
  data: {
    article: Article;
    relatedArticles: RelatedArticle[];
  };
  error?: string;
}

interface CommentApiResponse {
  success: boolean;
  data: Comment;
  error?: string;
}

interface LikeApiResponse {
  success: boolean;
  data: {
    isLiked: boolean;
    likesCount: number;
  };
  error?: string;
}

interface UserApiResponse {
  success: boolean;
  data: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatarUrl: string | null;
  } | null;
  error?: string;
}

// Tambahan interface untuk API response save article
interface SaveArticleApiResponse {
  success: boolean;
  data: {
    isSaved: boolean;
    savesCount: number;
    message?: string;
  };
  error?: string;
}

export default function ArticleDetailPage() {
  const params = useParams();
  const pathname = usePathname();

  const slug = params.slug as string;

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userLoading, setUserLoading] = useState(true);

  const [article, setArticle] = useState<Article | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<RelatedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isSaved, setIsSaved] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  // const [commentsLoading, setCommentsLoading] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Set<string>>(
    new Set()
  );
  const [savesCount, setSavesCount] = useState(0);
  const [saveLoading, setSaveLoading] = useState(false);
  const [popularTags, setPopularTags] = useState<PopularTag[]>([]);

  const fullUrl = `https://gnews.vercel.app${pathname}`;
  // 3. Update useEffect untuk fetch current user
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        setUserLoading(true);
        const response = await fetch("/api/user");
        const data: UserApiResponse = await response.json();

        if (data.success && data.data) {
          setCurrentUser(data.data);
        } else {
          setCurrentUser(null);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        setCurrentUser(null);
      } finally {
        setUserLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  // Fetch article data
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/user/article/${slug}`);
        const data: ApiResponse = await response.json();

        if (!data.success) {
          throw new Error(data.error || "Failed to fetch article");
        }

        setArticle(data.data.article);
        setRelatedArticles(data.data.relatedArticles);
        setComments(data.data.article.comments);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchArticle();
    }
  }, [slug]);

  useEffect(() => {
    const fetchPopularTags = async () => {
      try {
        const response = await fetch("/api/tags/popular");
        const data = await response.json();
        if (data.success) {
          setPopularTags(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch popular tags:", error);
      }
    };
    fetchPopularTags();
  }, []);

  useEffect(() => {
    if (!article) return;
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
  }, [article?.title, fullUrl]);

  useEffect(() => {
    const fetchSaveStatus = async () => {
      if (!article?.slug) return;

      try {
        const response = await fetch(
          `/api/user/saved-articles/${article.slug}`
        );
        const data: SaveArticleApiResponse = await response.json();

        if (data.success) {
          setIsSaved(data.data.isSaved);
          setSavesCount(data.data.savesCount);
        }
      } catch (error) {
        console.error("Error fetching save status:", error);
      }
    };

    if (article && currentUser !== null) {
      fetchSaveStatus();
    }
  }, [article?.slug, currentUser]);

  const handleSave = async () => {
    if (!currentUser) {
      alert("Silakan login untuk menyimpan artikel");
      return;
    }

    if (!article) return;

    try {
      setSaveLoading(true);
      const method = isSaved ? "DELETE" : "POST";
      const response = await fetch(`/api/user/saved-articles/${article.slug}`, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data: SaveArticleApiResponse = await response.json();

      if (data.success) {
        setIsSaved(data.data.isSaved);
        setSavesCount(data.data.savesCount);

        // Show success message
        const message = data.data.isSaved
          ? "Artikel berhasil disimpan!"
          : "Artikel berhasil dihapus dari simpanan!";

        // You can replace this with a toast notification if you have one
        toast.success(message);
      } else {
        toast.error(data.error || "Terjadi kesalahan");
      }
    } catch (error) {
      console.error("Error saving/unsaving article:", error);
      alert("Terjadi kesalahan saat menyimpan artikel");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleShare = (platform: string) => {
    if (!article) return;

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
        navigator.clipboard.writeText(url);
        toast.success("Link copied! Share it on Instagram");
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
        toast.success("Link berhasil disalin!");
        break;
    }
  };

  const handleCommentLike = async (commentId: string) => {
    if (!currentUser) {
      alert("Silakan login untuk menyukai komentar");
      return;
    }

    try {
      // Cari comment atau reply berdasarkan ID dengan lebih spesifik
      let targetComment: Comment | Reply | null = null;
      let isReply = false;
      let parentCommentId: string | null = null;

      // Cek apakah ini adalah top-level comment
      const topLevelComment = comments.find((c) => c.id === commentId);
      if (topLevelComment) {
        targetComment = topLevelComment;
        isReply = false;
      } else {
        // Cek apakah ini adalah reply
        for (const comment of comments) {
          const reply = comment.replies.find((r) => r.id === commentId);
          if (reply) {
            targetComment = reply;
            isReply = true;
            parentCommentId = comment.id;
            break;
          }
        }
      }

      if (!targetComment) {
        console.error("Comment not found");
        return;
      }

      const method = targetComment.isLikedByUser ? "DELETE" : "POST";
      const response = await fetch(`/api/user/comment-like/${commentId}`, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data: LikeApiResponse = await response.json();

      if (data.success) {
        setComments((prevComments) =>
          prevComments.map((comment) => {
            if (!isReply && comment.id === commentId) {
              // Update top-level comment
              return {
                ...comment,
                likesCount: data.data.likesCount,
                isLikedByUser: data.data.isLiked,
              };
            } else if (isReply && comment.id === parentCommentId) {
              // Update reply dalam comment
              return {
                ...comment,
                replies: comment.replies.map((reply) => {
                  if (reply.id === commentId) {
                    return {
                      ...reply,
                      likesCount: data.data.likesCount,
                      isLikedByUser: data.data.isLiked,
                    };
                  }
                  return reply;
                }),
              };
            }
            return comment;
          })
        );
      } else {
        toast.error(data.error || "Gagal menyukai komentar");
      }
    } catch (error) {
      console.error("Error liking comment:", error);
      alert("Terjadi kesalahan saat menyukai komentar");
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !article || !currentUser) {
      if (!currentUser) {
        alert("Silakan login untuk menambahkan komentar");
        return;
      }
      return;
    }

    try {
      const response = await fetch(`/api/user/comment/${article.slug}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newComment,
        }),
      });

      const data: CommentApiResponse = await response.json();

      if (data.success) {
        setComments([data.data, ...comments]);
        setNewComment("");
        setArticle((prev) =>
          prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : null
        );
      } else {
        toast.error(data.error || "Gagal menambahkan komentar");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
      alert("Terjadi kesalahan saat menambahkan komentar");
    }
  };

  const handleAddReply = async (e: React.FormEvent, parentId: string) => {
    e.preventDefault();
    if (!replyContent.trim() || !article || !currentUser) {
      if (!currentUser) {
        alert("Silakan login untuk membalas komentar");
        return;
      }
      return;
    }

    try {
      const response = await fetch(`/api/user/comment/${article.slug}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: replyContent,
          parentId,
        }),
      });

      const data: CommentApiResponse = await response.json();

      if (data.success) {
        setComments((prevComments) =>
          prevComments.map((comment) => {
            if (comment.id === parentId) {
              return {
                ...comment,
                replies: [...comment.replies, data.data as Reply],
                repliesCount: comment.repliesCount + 1,
              };
            }
            return comment;
          })
        );
        setReplyContent("");
        setReplyingTo(null);
        setArticle((prev) =>
          prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : null
        );
      } else {
        alert(data.error || "Gagal menambahkan balasan");
      }
    } catch (error) {
      console.error("Error adding reply:", error);
      alert("Terjadi kesalahan saat menambahkan balasan");
    }
  };

  const toggleCommentExpansion = (commentId: string) => {
    setExpandedComments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const formatDate = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: idLocale,
    });
  };

  const formatPublishDate = (dateString: string) => {
    return format(new Date(dateString), "dd MMMM yyyy", { locale: idLocale });
  };

  // const renderContent = (content: any) => {
  //   if (typeof content === "string") {
  //     return content;
  //   }

  //   // Handle Tiptap JSON content
  //   if (content && typeof content === "object") {
  //     // Jika menggunakan Tiptap dan menyimpan HTML
  //     if (content.html) {
  //       return content.html;
  //     }

  //     // Jika menyimpan sebagai JSON dari Tiptap
  //     if (content.type === "doc" && content.content) {
  //       // Anda bisa menggunakan library untuk convert JSON ke HTML
  //       // Atau render langsung jika sudah dalam format HTML
  //       return JSON.stringify(content, null, 2); // Fallback
  //     }
  //   }

  //   return String(content);
  // };

  const isUserLoggedIn = !userLoading && currentUser;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* <Navbar /> */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              <span className="text-lg ext-muted-foreground">
                Memuat artikel...
              </span>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-background">
        {/* <Navbar /> */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-foreground mb-2">
                Artikel Tidak Ditemukan
              </h1>
              <p className="text-muted-foreground mb-4">
                {error || "Artikel yang Anda cari tidak dapat ditemukan."}
              </p>
              <button
                onClick={() => window.history.back()}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Kembali
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* <Navbar /> */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Article Content */}
          <div className="lg:col-span-3">
            <article className="bg-card rounded-xl shadow-lg overflow-hidden">
              {/* Article Header */}
              <div className="p-8">
                <div className="flex items-center space-x-2 mb-4">
                  <span className="bg-primary text-primary-foreground px-3 py-1 hover:bg-primary/90 rounded-full text-sm font-medium">
                    {article.category.name}
                  </span>
                </div>

                <h1 className="text-3xl md:text-4xl font-bold text-foreground-900 mb-4 leading-tight">
                  {article.title}
                </h1>

                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  {article.excerpt}
                </p>

                <div className="flex items-center justify-between border-b border-border pb-6">
                  <div className="flex items-center space-x-4">
                    <img
                      src={
                        article.author.avatarUrl ||
                        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&h=50&fit=crop&crop=face"
                      }
                      alt={article.author.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-foreground">
                        {article.author.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {article.author.role}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-sm text-gray-500 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span>{formatPublishDate(article.publishedAt)}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Eye className="w-4 h-4" />
                      <span>
                        {Math.floor(Math.random() * 5000) + 1000} views
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Featured Image */}
              {article.featuredImage && (
                <div className="relative">
                  <img
                    src={article.featuredImage}
                    alt={article.title}
                    className="w-full h-96 object-cover"
                  />
                </div>
              )}

              {/* Article Body */}
              <div className="p-8">
                <div
                  className="prose prose-lg max-w-none text-foreground leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />

                {/* Tags */}
                {article.tags.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-border">
                    <h4 className="text-sm font-semibold text-foreground mb-3">
                      Tags:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {article.tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-1 rounded-full text-sm  cursor-pointer transition-colors"
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>

            {/* Comments Section */}
            <div className="mt-8 bg-card rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-foreground mb-6">
                Komentar ({article.commentsCount})
              </h3>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="mb-8">
                <div className="flex space-x-4">
                  <img
                    src={
                      currentUser?.avatarUrl ||
                      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop&crop=face"
                    }
                    alt="Your avatar"
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder={
                        isUserLoggedIn
                          ? "Tulis komentar Anda..."
                          : "Silakan login untuk menambahkan komentar"
                      }
                      disabled={!isUserLoggedIn}
                      className="w-full p-4 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                      rows={3}
                    />
                    <div className="flex justify-end mt-3">
                      <button
                        type="submit"
                        disabled={!newComment.trim() || !isUserLoggedIn}
                        className="bg-primary  text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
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
                        src={
                          comment.user.avatarUrl ||
                          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop&crop=face"
                        }
                        alt={comment.user.name}
                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold text-foreground">
                            {comment.user.name}
                          </h4>
                          <span className="text-gray-500 text-sm">•</span>
                          <span className="text-gray-500 text-sm">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-foreground mb-3">
                          {comment.content}
                        </p>
                        <div className="flex items-center space-x-4">
                          <button
                            onClick={() => handleCommentLike(comment.id)}
                            disabled={!currentUser}
                            className={`flex items-center space-x-1 transition-colors ${
                              comment.isLikedByUser
                                ? "text-destructive"
                                : "text-muted-foreground hover:text-destructive"
                            } disabled:cursor-not-allowed disabled:opacity-50`}
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                comment.isLikedByUser ? "fill-current" : ""
                              }`}
                            />
                            <span>{comment.likesCount}</span>
                          </button>
                          <button
                            onClick={() =>
                              setReplyingTo(
                                replyingTo === comment.id ? null : comment.id
                              )
                            }
                            disabled={!currentUser}
                            className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Reply className="w-4 h-4" />
                            <span>Balas</span>
                          </button>
                          {comment.repliesCount > 0 && (
                            <button
                              onClick={() => toggleCommentExpansion(comment.id)}
                              className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors"
                            >
                              {expandedComments.has(comment.id) ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                              <span>{comment.repliesCount} balasan</span>
                            </button>
                          )}
                        </div>

                        {/* Reply Form */}
                        {replyingTo === comment.id && (
                          <form
                            onSubmit={(e) => handleAddReply(e, comment.id)}
                            className="mt-4 ml-4"
                          >
                            <div className="flex space-x-3">
                              <img
                                src={
                                  currentUser?.avatarUrl ||
                                  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=32&h=32&fit=crop&crop=face"
                                }
                                alt="Your avatar"
                                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                              />
                              <div className="flex-1">
                                <textarea
                                  value={replyContent}
                                  onChange={(e) =>
                                    setReplyContent(e.target.value)
                                  }
                                  placeholder="Tulis balasan Anda..."
                                  className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent resize-none text-sm"
                                  rows={2}
                                />
                                <div className="flex justify-end space-x-2 mt-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReplyingTo(null);
                                      setReplyContent("");
                                    }}
                                    className="text-gray-500 hover:text-foreground px-3 py-1 text-sm"
                                  >
                                    Batal
                                  </button>
                                  <button
                                    type="submit"
                                    disabled={!replyContent.trim()}
                                    className="bg-blue-600 text-white px-4 py-1 rounded text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                  >
                                    Balas
                                  </button>
                                </div>
                              </div>
                            </div>
                          </form>
                        )}

                        {/* Replies */}
                        {expandedComments.has(comment.id) &&
                          comment.replies.length > 0 && (
                            <div className="mt-4 ml-4 space-y-4">
                              {comment.replies.map((reply) => (
                                <div key={reply.id} className="flex space-x-3">
                                  <img
                                    src={
                                      reply.user.avatarUrl ||
                                      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=32&h=32&fit=crop&crop=face"
                                    }
                                    alt={reply.user.name}
                                    className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                                  />
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <h5 className="font-medium text-foreground text-sm">
                                        {reply.user.name}
                                      </h5>
                                      <span className="text-gray-500 text-xs">
                                        •
                                      </span>
                                      <span className="text-gray-500 text-xs">
                                        {formatDate(reply.createdAt)}
                                      </span>
                                    </div>
                                    <p className="text-foreground text-sm mb-2">
                                      {reply.content}
                                    </p>
                                    <button
                                      onClick={() =>
                                        handleCommentLike(reply.id)
                                      } // Gunakan reply.id, bukan comment.id
                                      disabled={!currentUser}
                                      className={`flex items-center space-x-1 transition-colors ${
                                        reply.isLikedByUser // Gunakan reply.isLikedByUser, bukan comment.isLikedByUser
                                          ? "text-red-600"
                                          : "text-gray-500 hover:text-red-600"
                                      } disabled:cursor-not-allowed disabled:opacity-50`}
                                    >
                                      <Heart
                                        className={`w-4 h-4 ${
                                          reply.isLikedByUser // Gunakan reply.isLikedByUser
                                            ? "fill-current"
                                            : ""
                                        }`}
                                      />
                                      <span>{reply.likesCount}</span>{" "}
                                      {/* Gunakan reply.likesCount */}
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
            <div className="sticky top-24 space-y-6">
              {/* Share & Save Actions */}
              <ShareSaveActions
                isSaved={isSaved}
                savesCount={savesCount}
                saveLoading={saveLoading}
                onToggleSave={handleSave}
                onShare={handleShare}
              />
              {/* Related Articles */}
              {relatedArticles.length > 0 && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h4 className="font-semibold text-foreground mb-4">
                    Artikel Terkait
                  </h4>
                  <div className="space-y-4">
                    {relatedArticles.map((relatedArticle) => (
                      <div
                        key={relatedArticle.id}
                        className="group cursor-pointer"
                        onClick={() =>
                          (window.location.href = `/artikel/${relatedArticle.slug}`)
                        }
                      >
                        <div className="flex space-x-3">
                          <img
                            src={
                              relatedArticle.featuredImage ||
                              "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=80&h=64&fit=crop"
                            }
                            alt={relatedArticle.title}
                            className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h5 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary-foreground transition-colors">
                              {relatedArticle.title}
                            </h5>
                            <div className="flex items-center space-x-2 mt-2">
                              <span className="text-xs text-primary-foreground font-medium">
                                {relatedArticle.category.name}
                              </span>
                              <span className="text-xs text-gray-500">•</span>
                              <span className="text-xs text-gray-500">
                                {formatDate(relatedArticle.publishedAt)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1 mt-1">
                              <Eye className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-500">
                                {Math.floor(Math.random() * 1000) + 100} views
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button className="w-full mt-6 bg-secondary hover:bg-secondary/90 text-secondary-foreground font-medium py-3 rounded-lg transition-colors flex items-center justify-center space-x-2">
                    <span>Lihat Semua</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Popular Tags */}
              {popularTags.length > 0 && (
                <div className="bg-card rounded-xl shadow-lg p-6">
                  <h4 className="font-semibold text-foreground mb-4">
                    Tag Populer
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {popularTags.map((tag) => (
                      <span
                        key={tag.id}
                        onClick={() => router.push(`/tag/${tag.slug}`)} // Navigasi ke halaman tag
                        className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1 rounded-full text-sm cursor-pointer transition-colors"
                      >
                        #{tag.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
