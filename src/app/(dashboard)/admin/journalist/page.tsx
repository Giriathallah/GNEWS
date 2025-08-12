"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface Journalist {
  id: string;
  name: string;
  email: string;
  articleCount: number;
  createdAt: string;
}

export default function JournalistsPage() {
  const [journalists, setJournalists] = useState<Journalist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedJournalist, setSelectedJournalist] =
    useState<Journalist | null>(null);
  const [newJournalistData, setNewJournalistData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const router = useRouter();

  useEffect(() => {
    fetchJournalists();
  }, []);

  const fetchJournalists = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/journalists");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch journalists");
      }

      const data = await response.json();
      setJournalists(data);
    } catch (error) {
      toast.error("Failed to load journalists", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateJournalist = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/admin/journalists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newJournalistData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create journalist account");
      }

      toast.success("Journalist account created successfully");
      setIsAddDialogOpen(false);
      setNewJournalistData({ name: "", email: "", password: "" });
      fetchJournalists();
    } catch (error) {
      toast.error("Failed to create journalist account", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  const handleDeleteJournalist = async () => {
    if (!selectedJournalist) return;

    try {
      const response = await fetch(
        `/api/admin/journalists/${selectedJournalist.id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete journalist");
      }

      toast.success("Journalist deleted successfully");
      setIsDeleteDialogOpen(false);
      setSelectedJournalist(null);
      fetchJournalists();
    } catch (error) {
      toast.error("Failed to delete journalist", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Journalist Management</h1>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Journalist
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Journalists</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              Loading journalists...
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Articles</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {journalists.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">
                      No journalists found.
                    </TableCell>
                  </TableRow>
                ) : (
                  journalists.map((journalist) => (
                    <TableRow key={journalist.id}>
                      <TableCell className="font-medium">
                        {journalist.name}
                      </TableCell>
                      <TableCell>{journalist.email}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {journalist.articleCount}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(journalist.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              router.push(
                                `/admin/journalists/${journalist.id}`
                              );
                            }}
                          >
                            View
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedJournalist(journalist);
                              setIsDeleteDialogOpen(true);
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Journalist Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Journalist</DialogTitle>
            <DialogDescription>
              Create a new journalist account. They will have access to publish
              content.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateJournalist}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  className="col-span-3"
                  value={newJournalistData.name}
                  onChange={(e) =>
                    setNewJournalistData({
                      ...newJournalistData,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  className="col-span-3"
                  value={newJournalistData.email}
                  onChange={(e) =>
                    setNewJournalistData({
                      ...newJournalistData,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="password" className="text-right">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  className="col-span-3"
                  value={newJournalistData.password}
                  onChange={(e) =>
                    setNewJournalistData({
                      ...newJournalistData,
                      password: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Add Journalist</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete journalist{" "}
              {selectedJournalist?.name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteJournalist}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
