// app/journalist/tags/page.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { Plus, Loader2 } from "lucide-react"; // Import Loader2 for button spinner
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
// import { Spinner } from "@/components/ui/spinner"; // No longer needed
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { TagForm } from "./tagForm";
import { CategoryAndTagTableSkeleton } from "./skeletons/categoryAndTagSkeleton"; // Import skeleton component

interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // Fetch tags
  const fetchTags = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/tags");
      if (!response.ok) throw new Error("Failed to fetch tags");
      const data = await response.json();
      setTags(data);
    } catch (error) {
      console.error("Error fetching tags:", error);
      toast("Error", {
        description: "Failed to load tags",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  // Delete tag
  const handleDelete = async (id: string) => {
    try {
      setIsDeleting(id);
      const response = await fetch(`/api/tags/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete tag");
      }

      toast("Success", {
        description: "Tag deleted successfully",
      });

      fetchTags();
    } catch (error: any) {
      console.error("Error deleting tag:", error);
      toast("Error", {
        description: error.message || "Failed to delete tag",
      });
    } finally {
      setIsDeleting(null);
    }
  };

  // Handle form submission (create/update)
  const handleFormSubmit = async (
    formData: { name: string },
    tagId?: string
  ) => {
    try {
      const isEditing = !!tagId;
      const url = isEditing ? `/api/tags/${tagId}` : "/api/tags";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(
          data.error || `Failed to ${isEditing ? "update" : "create"} tag`
        );
      }

      toast("Success", {
        description: `Tag ${isEditing ? "updated" : "created"} successfully`,
      });

      setIsCreating(false);
      setEditingTag(null);
      fetchTags();
    } catch (error: any) {
      console.error(`Error ${tagId ? "updating" : "creating"} tag:`, error);
      toast("Error", {
        description:
          error.message || `Failed to ${tagId ? "update" : "create"} tag`,
      });
    }
  };

  return (
    <div className="container py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Tags</h1>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="w-4 h-4 mr-2" /> New Tag
        </Button>
      </div>

      {isLoading ? (
        <CategoryAndTagTableSkeleton />
      ) : tags.length === 0 ? (
        <div className="text-center py-10 border rounded-lg">
          <p className="text-gray-500">No tags found. Create your first tag!</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tags.map((tag) => (
              <TableRow key={tag.id}>
                <TableCell className="font-medium">{tag.name}</TableCell>
                <TableCell>{tag.slug}</TableCell>
                <TableCell>
                  {new Date(tag.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingTag(tag)}
                  >
                    Edit
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        className="text-destructive-foregrouond"
                        size="sm"
                      >
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete the tag &quot;
                          {tag.name}&quot;. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(tag.id)}
                          disabled={isDeleting === tag.id}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/80"
                        >
                          {isDeleting === tag.id ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin " />
                          ) : null}
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Create/Edit Modal */}
      <TagForm
        isOpen={isCreating || !!editingTag}
        onClose={() => {
          setIsCreating(false);
          setEditingTag(null);
        }}
        onSubmit={handleFormSubmit}
        tag={editingTag}
      />
    </div>
  );
}
