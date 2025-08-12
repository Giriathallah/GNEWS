"use client";

import StatCard from "@/components/dashboard/statCard";
import { useState, useEffect } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { DashboardSkeleton } from "@/components/dashboard/skeletons/dashboardSkeleton"; // Import skeleton component

interface ArticleData {
  id: string;
  title: string;
  createdAt: string;
  slug: string;
}

interface DashboardData {
  totalArticles: number;
  activeJournalists: number;
  newComments: number;
  recentArticles: ArticleData[];
  activeJournalistNames: string[];
}

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/admin/dashboard"); // Panggil API route App Router

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `HTTP error! status: ${response.status}`
          );
        }

        const data: DashboardData = await response.json();
        setDashboardData(data);
      } catch (e: any) {
        console.error("Failed to fetch dashboard data:", e);
        setError(
          e.message || "Failed to load dashboard data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    // Render the skeleton loader while data is being fetched
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="p-6 text-center text-destructive min-h-screen flex items-center justify-center">
        <p>Error: {error}</p>
        <p>
          Please ensure you are logged in and have the necessary permissions.
        </p>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="p-6 text-center text-muted-foreground min-h-screen flex items-center justify-center">
        <p>No dashboard data available.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Articles"
          value={dashboardData.totalArticles.toLocaleString()}
          bgColor="bg-blue-100"
          textColor="text-blue-600"
        />
        <StatCard
          title="Active Journalists"
          value={dashboardData.activeJournalists.toLocaleString()}
          bgColor="bg-green-100"
          textColor="text-green-600"
        />
        <StatCard
          title="New Comments (7 Days)"
          value={dashboardData.newComments.toLocaleString()}
          bgColor="bg-purple-100"
          textColor="text-purple-600"
        />
      </div>
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Recent Articles</h3>
          <div className="space-y-3">
            {dashboardData.recentArticles.length > 0 ? (
              dashboardData.recentArticles.map((article) => (
                <div
                  key={article.id}
                  className="flex items-center justify-between p-3 group hover:bg-primary rounded-md transition-colors"
                >
                  <a href={`/news/${article.slug}`} className="">
                    <span className="group-hover:text-primary-foreground">
                      {article.title}
                    </span>
                  </a>
                  <span className="text-sm text-muted-foreground group-hover:text-primary-foreground">
                    {formatDistanceToNowStrict(new Date(article.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No recent articles found.</p>
            )}
          </div>
        </div>
        <div className="bg-card p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Active Journalists</h3>
          <div className="space-y-3">
            {dashboardData.activeJournalistNames.length > 0 ? (
              dashboardData.activeJournalistNames.map((name, i) => (
                <div
                  key={name + i}
                  className="flex items-center p-3 hover:bg-primary rounded-md transition-colors group"
                >
                  <div className="h-8 w-8 bg-gray-300 rounded-full mr-3 flex items-center justify-center text-xs text-secondary-foreground font-semibold">
                    {name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                  <span className="group-hover:text-primary-foreground">
                    {name}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No active journalists found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
