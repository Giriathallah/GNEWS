import StatCard from "@/components/dashboard/statCard";

export default function NewsTab() {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Articles"
          value="1,234"
          bgColor="bg-blue-100"
          textColor="text-blue-600"
        />
        <StatCard
          title="Active Journalists"
          value="42"
          bgColor="bg-green-100"
          textColor="text-green-600"
        />
        <StatCard
          title="New Comments"
          value="87"
          bgColor="bg-purple-100"
          textColor="text-purple-600"
        />
      </div>
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Recent Articles</h3>
          <div className="space-y-3">
            {[
              "World Leaders Discuss Climate Change",
              "New Technology Breakthrough",
              "Sports Finals Result",
              "Economy Update 2025",
            ].map((title, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-md transition-colors"
              >
                <span>{title}</span>
                <span className="text-sm text-gray-500">2h ago</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="font-semibold mb-4">Active Journalists</h3>
          <div className="space-y-3">
            {["John Smith", "Maria Garcia", "Alex Johnson", "Sam Taylor"].map(
              (name, i) => (
                <div
                  key={i}
                  className="flex items-center p-3 hover:bg-gray-50 rounded-md transition-colors"
                >
                  <div className="h-8 w-8 bg-gray-300 rounded-full mr-3 flex items-center justify-center text-xs">
                    {name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <span>{name}</span>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
