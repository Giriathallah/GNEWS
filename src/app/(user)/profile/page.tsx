// app/profile/page.tsx
"use client";

import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Calendar,
  Bookmark,
  MessageSquare,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface UserData {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: string;
  createdAt: string;
  _count: {
    articles: number;
    comments: number;
    savedArticles: number;
  };
}

export default function ProfilePage() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/user/profile");
        const data = await response.json();

        if (data.success) {
          setUserData(data.data);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-foreground">Failed to load user data</p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Profile Sidebar */}
        <div className="w-full md:w-1/3 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center space-y-4">
                {userData.avatarUrl ? (
                  <img
                    src={userData.avatarUrl}
                    alt={userData.name}
                    className="w-32 h-32 rounded-full object-cover border-4 border-primary"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-primary flex items-center justify-center border-4 border-primary">
                    <User className="w-16 h-16 text-primary-foreground" />
                  </div>
                )}
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground">
                    {userData.name}
                  </h2>
                  <p className="text-muted-foreground">{userData.role}</p>
                </div>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Mail className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="text-foreground">{userData.email}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Member Since
                    </p>
                    <p className="text-foreground">
                      {formatDate(userData.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="w-full md:w-2/3 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-secondary p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Bookmark className="w-5 h-5 text-secondary-foreground" />
                    <h3 className="text-sm font-medium text-secondary-foreground">
                      Saved Articles
                    </h3>
                  </div>
                  <p className="text-2xl font-bold text-foreground mt-2">
                    {userData._count.savedArticles}
                  </p>
                </div>
                <div className="bg-secondary p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-5 h-5 text-secondary-foreground" />
                    <h3 className="text-sm font-medium text-secondary-foreground">
                      Comments
                    </h3>
                  </div>
                  <p className="text-2xl font-bold text-foreground mt-2">
                    {userData._count.comments}
                  </p>
                </div>
                <div className="bg-secondary p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <User className="w-5 h-5 text-secondary-foreground" />
                    <h3 className="text-sm font-medium text-secondary-foreground">
                      Articles
                    </h3>
                  </div>
                  <p className="text-2xl font-bold text-foreground mt-2">
                    {userData._count.articles}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    No recent activity
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
