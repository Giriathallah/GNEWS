"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
  ArrowLeft,
  Image as ImageIcon,
  Loader2,
  Save,
  Eye,
  Upload,
  X,
  Tag,
  FolderOpen,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Link2,
  ChevronDown,
  Search,
  Check,
} from "lucide-react";
import { useEditor, EditorContent, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import { Link as TiptapLink } from "@tiptap/extension-link";
import { Image as TiptapImage } from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { Underline as TiptapUnderline } from "@tiptap/extension-underline";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  CldUploadWidget,
  CloudinaryUploadWidgetResults,
} from "next-cloudinary";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MultiSelect } from "../ui/multiSelect";
import { Badge } from "@/components/ui/badge";

// Define schema for form validation
const articleSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  excerpt: z
    .string()
    .min(10, "Excerpt must be at least 10 characters")
    .max(300, "Excerpt cannot exceed 300 characters"),
  content: z.string().min(1, "Content is required"),
  categoryId: z.string().min(1, "Please select a category"),
  tagIds: z.array(z.string()).min(1, "Please select at least one tag"),
  featuredImage: z.string().optional(),
  published: z.boolean().default(false),
});

export type ArticleFormValues = z.infer<typeof articleSchema>;
export interface Category {
  id: string;
  name: string;
}
export interface Tag {
  id: string;
  name: string;
}

interface ArticleFormProps {
  mode: "create" | "edit";
  initialData?: ArticleFormValues;
  categories: Category[];
  tags: Tag[];
  onSubmit: (values: ArticleFormValues) => Promise<void>;
}

const EditorMenuBar = ({ editor }: { editor: Editor | null }) => {
  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl);

    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  if (!editor) {
    return null;
  }

  return (
    <div className="border-b border-input p-2 bg-muted/50 flex flex-wrap gap-1">
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("bold") ? "bg-muted" : ""
        }`}
      >
        <Bold className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("italic") ? "bg-muted" : ""
        }`}
      >
        <Italic className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("underline") ? "bg-muted" : ""
        }`}
      >
        <Underline className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("strike") ? "bg-muted" : ""
        }`}
      >
        <Strikethrough className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("heading", { level: 1 }) ? "bg-muted" : ""
        }`}
      >
        <Heading1 className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("heading", { level: 2 }) ? "bg-muted" : ""
        }`}
      >
        <Heading2 className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("heading", { level: 3 }) ? "bg-muted" : ""
        }`}
      >
        <Heading3 className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("bulletList") ? "bg-muted" : ""
        }`}
      >
        <List className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("orderedList") ? "bg-muted" : ""
        }`}
      >
        <ListOrdered className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("blockquote") ? "bg-muted" : ""
        }`}
      >
        <Quote className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={setLink}
        className={`p-2 rounded hover:bg-muted ${
          editor.isActive("link") ? "bg-muted" : ""
        }`}
      >
        <Link2 className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        className="p-2 rounded hover:bg-muted"
      >
        <Minus className="h-4 w-4" />
      </button>
    </div>
  );
};

export default function ArticleForm({
  mode,
  initialData,
  categories,
  tags,
  onSubmit,
}: ArticleFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("write");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");

  const [tagSearch, setTagSearch] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ArticleFormValues>({
    resolver: zodResolver(articleSchema),
    defaultValues: initialData || {
      title: "",
      excerpt: "",
      content: "",
      categoryId: "",
      tagIds: [],
      featuredImage: "",
      published: false,
    },
  });
  // const tagOptions = tags.map((tag) => ({
  //   value: tag.id,
  //   label: tag.name,
  // }));
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      TiptapUnderline,
      TiptapLink.configure({ openOnClick: false }),
      TiptapImage,
      Placeholder.configure({
        placeholder: "Tulis konten artikel Anda di sini...",
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Heading.configure({ levels: [1, 2, 3] }),
    ],
    content: watch("content"),
    onUpdate: ({ editor }) => {
      setValue("content", editor.getHTML(), { shouldValidate: true });
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base dark:prose-invert focus:outline-none min-h-[500px] p-4",
      },
    },
  });

  // Category search handler
  const handleCategorySearch = (search: string) => {
    setCategorySearch(search);
  };

  // Tags search handler
  const handleTagSearch = (search: string) => {
    setTagSearch(search);
  };

  // Filtered tags
  const filteredTags = tags.filter((tag) =>
    tag.name.toLowerCase().includes(tagSearch.toLowerCase())
  );

  const handleImageUploadSuccess = (results: CloudinaryUploadWidgetResults) => {
    const info = results.info;
    if (typeof info === "object" && info !== null && "secure_url" in info) {
      const secureUrl = info.secure_url as string;
      setValue("featuredImage", secureUrl, { shouldValidate: true });
    }
  };

  const onFormSubmit = async (data: ArticleFormValues) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } catch (error) {
      console.error("Submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Articles</span>
              </button>
              <div className="h-6 w-px bg-border" />
              <h1 className="text-2xl font-semibold text-foreground">
                {mode === "create" ? "Create New Article" : "Edit Article"}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setActiveTab(activeTab === "write" ? "preview" : "write")
                }
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <Eye className="h-4 w-4 mr-2 inline" />
                {activeTab === "write" ? "Preview" : "Edit"}
              </button>
              <button
                onClick={handleSubmit(onFormSubmit)}
                disabled={isSubmitting}
                className="px-6 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {mode === "create" ? "Creating..." : "Updating..."}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {mode === "create" ? "Create Article" : "Update Article"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Kolom Kiri - Konten Utama */}
            <div className="lg:col-span-2 space-y-6">
              {/* Judul */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Article Title *
                </label>
                <input
                  {...register("title")}
                  placeholder="Enter a compelling article title..."
                  className={`w-full px-4 py-3 text-lg bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring transition-colors ${
                    errors.title
                      ? "border-destructive"
                      : "border-input hover:border-accent-foreground/20"
                  }`}
                />
                {errors.title && (
                  <p className="text-sm text-destructive">
                    {errors.title.message}
                  </p>
                )}
              </div>

              {/* Kutipan */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Excerpt *
                </label>
                <textarea
                  {...register("excerpt")}
                  placeholder="Write a brief summary that will appear in article listings..."
                  rows={3}
                  className={`w-full px-4 py-3 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring resize-none transition-colors ${
                    errors.excerpt
                      ? "border-destructive"
                      : "border-input hover:border-accent-foreground/20"
                  }`}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  {errors.excerpt ? (
                    <span className="text-destructive">
                      {errors.excerpt.message}
                    </span>
                  ) : (
                    <span>Brief summary for article listings</span>
                  )}
                  <span>{watch("excerpt")?.length || 0}/300</span>
                </div>
              </div>

              {/* Editor Konten */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Konten Artikel *
                </label>
                {activeTab === "write" ? (
                  <div
                    className={`border rounded-lg overflow-hidden ${
                      errors.content ? "border-destructive" : "border-input"
                    }`}
                  >
                    <EditorMenuBar editor={editor} />
                    <EditorContent editor={editor} />
                  </div>
                ) : (
                  <div className="min-h-[500px] p-4 bg-background border border-input rounded-lg">
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{
                        __html:
                          watch("content") ||
                          "<p class='text-muted-foreground italic'>Tidak ada untuk ditampilkan.</p>",
                      }}
                    />
                  </div>
                )}
                {errors.content && (
                  <p className="text-sm text-destructive">
                    {errors.content.message}
                  </p>
                )}
              </div>
            </div>

            {/* Kolom Kanan - Sidebar */}
            <div className="space-y-6">
              {/* Opsi Publishing */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  Publishing
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-foreground">
                      Publish immediately
                    </label>
                    <button
                      type="button"
                      onClick={() => setValue("published", !watch("published"))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        watch("published") ? "bg-primary" : "bg-input"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                          watch("published") ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {watch("published")
                      ? "Article will be published immediately"
                      : "Article will be saved as draft"}
                  </p>
                </div>
              </div>

              {/* Kategori */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <FolderOpen className="h-5 w-5" />
                  Category *
                </h3>

                <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="w-full flex items-center justify-between px-4 py-2 border border-input rounded-md hover:bg-accent hover:text-accent-foreground"
                    >
                      {watch("categoryId")
                        ? categories.find((c) => c.id === watch("categoryId"))
                            ?.name
                        : "Select a category"}
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                      <div className="flex items-center border-b px-3">
                        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                        <CommandInput
                          placeholder="Search categories..."
                          value={categorySearch}
                          onValueChange={setCategorySearch}
                        />
                      </div>
                      <CommandList>
                        <CommandEmpty>No categories found.</CommandEmpty>
                        <CommandGroup>
                          {filteredCategories.map((category) => (
                            <CommandItem
                              key={category.id}
                              value={category.id}
                              onSelect={() => {
                                setValue("categoryId", category.id);
                                setCategoryOpen(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${
                                  watch("categoryId") === category.id
                                    ? "opacity-100"
                                    : "opacity-0"
                                }`}
                              />
                              {category.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                {errors.categoryId && (
                  <p className="text-sm text-destructive mt-2">
                    {errors.categoryId.message}
                  </p>
                )}
              </div>

              {/* Tags */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Tags *
                </h3>

                <MultiSelect
                  options={filteredTags.map((tag) => ({
                    value: tag.id,
                    label: tag.name,
                  }))}
                  selected={watch("tagIds") || []}
                  onChange={(selected) => setValue("tagIds", selected)}
                  placeholder="Select tags..."
                  className="w-full"
                  onSearch={handleTagSearch}
                />

                {errors.tagIds && (
                  <p className="text-sm text-destructive mt-2">
                    {errors.tagIds.message}
                  </p>
                )}
              </div>

              {/* Gambar Unggulan (Featured Image) */}
              <div className="bg-card border border-border rounded-lg p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Gambar Unggulan
                </h3>
                <CldUploadWidget
                  uploadPreset="news_articles"
                  onSuccess={handleImageUploadSuccess}
                >
                  {({ open }) => {
                    const imageUrl = watch("featuredImage");
                    if (imageUrl) {
                      return (
                        <div className="space-y-4">
                          <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border">
                            <img
                              src={imageUrl}
                              alt="Preview"
                              className="object-cover w-full h-full"
                            />
                            <button
                              type="button"
                              onClick={() => setValue("featuredImage", "")}
                              className="absolute top-2 right-2 p-1 bg-background/80 rounded-full hover:bg-background transition-colors"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => open()}
                            className="w-full px-4 py-2 text-sm font-medium text-muted-foreground border border-input rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
                          >
                            Ganti Gambar
                          </button>
                        </div>
                      );
                    }
                    return (
                      <button
                        type="button"
                        onClick={() => open()}
                        className="w-full px-4 py-8 border-2 border-dashed border-input rounded-lg hover:border-accent-foreground/20 transition-colors group"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Upload className="h-8 w-8 text-muted-foreground group-hover:text-foreground" />
                          <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground">
                            Upload Gambar
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Rekomendasi rasio 16:9
                          </span>
                        </div>
                      </button>
                    );
                  }}
                </CldUploadWidget>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header Skeleton */}
      <div className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-4 w-32 bg-muted animate-pulse rounded" />
              <div className="h-6 w-px bg-border" />
              <div className="h-8 w-48 bg-muted animate-pulse rounded" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-9 w-24 bg-muted animate-pulse rounded-lg" />
              <div className="h-9 w-32 bg-muted animate-pulse rounded-lg" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column Skeleton */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-2">
              <div className="h-5 w-24 bg-muted animate-pulse rounded" />
              <div className="h-12 bg-muted animate-pulse rounded-lg" />
            </div>
            <div className="space-y-2">
              <div className="h-5 w-20 bg-muted animate-pulse rounded" />
              <div className="h-20 bg-muted animate-pulse rounded-lg" />
            </div>
            <div className="space-y-2">
              <div className="h-5 w-32 bg-muted animate-pulse rounded" />
              <div className="h-96 bg-muted animate-pulse rounded-lg" />
            </div>
          </div>

          {/* Right Column Skeleton */}
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-lg p-6"
              >
                <div className="h-6 w-24 bg-muted animate-pulse rounded mb-4" />
                <div className="space-y-3">
                  <div className="h-4 bg-muted animate-pulse rounded" />
                  <div className="h-4 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

ArticleForm.LoadingSkeleton = LoadingSkeleton;
