// app/dashboard/page.tsx
"use client";

import StatCard from "@/components/dashboard/statCard";
import { useEffect, useState } from "react";
import { DashboardSkeleton } from "@/components/dashboard/skeletons/dashboardSkeleton";

interface DashboardData {
  totalArticles: number;
  totalPublishedArticles: number;
  totalDraftArticles: number;
  newComments: number;
  recentArticles: {
    title: string;
    createdAt: string;
    slug: string;
    published: boolean;
  }[];
}

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("/api/journalist/dashboard");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: DashboardData = await response.json();
        setDashboardData(data);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-500">
        Error loading dashboard data: {error}
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Your Dashboard Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Articles"
          value={dashboardData?.totalArticles.toLocaleString() || "N/A"}
          bgColor="bg-blue-100"
          textColor="text-blue-600"
        />
        <StatCard
          title="Published Articles" // New title
          value={
            dashboardData?.totalPublishedArticles.toLocaleString() || "N/A"
          }
          bgColor="bg-green-100"
          textColor="text-green-600"
        />
        <StatCard
          title="Draft Articles" // New title
          value={dashboardData?.totalDraftArticles.toLocaleString() || "N/A"}
          bgColor="bg-orange-100" // Changed color for draft
          textColor="text-orange-600"
        />
        <StatCard
          title="New Comments (24h)"
          value={dashboardData?.newComments.toLocaleString() || "N/A"}
          bgColor="bg-purple-100"
          textColor="text-purple-600"
        />
      </div>
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Your Recent Articles</h3>
          <div className="space-y-3">
            {dashboardData?.recentArticles.length === 0 ? (
              <p className="text-gray-500">No recent articles found.</p>
            ) : (
              dashboardData?.recentArticles.map((article, i) => (
                <div
                  key={article.slug || i}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <span>
                    {article.title}
                    {article.published ? (
                      <span className="ml-2 px-2 py-0.5 text-xs font-semibold text-green-700 bg-green-100 rounded-full">
                        Published
                      </span>
                    ) : (
                      <span className="ml-2 px-2 py-0.5 text-xs font-semibold text-gray-700 bg-gray-100 rounded-full">
                        Draft
                      </span>
                    )}
                  </span>
                  <span className="text-sm text-gray-500">
                    {article.createdAt
                      ? new Date(article.createdAt).toLocaleDateString("id-ID")
                      : "N/A"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
        {/* Remove the Active Journalists section as it's not relevant for individual journalist dashboard */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-4">
            Recent Comments on Your Articles
          </h3>
          {/* You might want to fetch actual recent comments here,
              but for simplicity, we'll just show a placeholder or
              reuse the "New Comments" stat if you don't need a list.
              If you want a list, you'd need another API call. */}
          <p className="text-gray-500">
            Current implementation only shows the count of new comments. To
            display a list, another API endpoint or data fetch would be needed.
          </p>
          {/* Example placeholder if you want to reuse the count, or show actual comments */}
          {/* <div className="text-lg font-bold text-gray-800">
            {dashboardData?.newComments.toLocaleString() || "0"} New Comments
          </div> */}
        </div>
      </div>
    </div>
  );
}
