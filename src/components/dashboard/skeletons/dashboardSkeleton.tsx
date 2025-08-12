// components/skeletons/DashboardSkeleton.tsx
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div className="p-6">
      <Skeleton className="h-8 w-64 mb-6" /> {/* Title Skeleton */}
      {/* Stat Cards Skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="p-6 rounded-lg shadow-sm">
          <Skeleton className="h-6 w-3/4 mb-2" />
          <Skeleton className="h-10 w-1/2" />
        </div>
        <div className="p-6 rounded-lg shadow-sm">
          <Skeleton className="h-6 w-3/4 mb-2" />
          <Skeleton className="h-10 w-1/2" />
        </div>
        <div className="p-6 rounded-lg shadow-sm">
          <Skeleton className="h-6 w-3/4 mb-2" />
          <Skeleton className="h-10 w-1/2" />
        </div>
      </div>
      {/* Recent Articles & Active Journalists Skeletons */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Articles Skeleton */}
        <div className="bg-card p-6 rounded-lg shadow">
          <Skeleton className="h-6 w-48 mb-4" /> {/* Section Title */}
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>

        {/* Active Journalists Skeleton */}
        <div className="bg-card p-6 rounded-lg shadow">
          <Skeleton className="h-6 w-48 mb-4" /> {/* Section Title */}
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center p-3">
                <Skeleton className="h-8 w-8 rounded-full mr-3" />
                <Skeleton className="h-6 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
