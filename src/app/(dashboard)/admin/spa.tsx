"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Newspaper,
  Users,
  LogOut,
  Menu,
} from "lucide-react";
import JournalistTab from "./journalistTab";
import NewsTab from "./newsTab";

export default function Dashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobileSidebar = () => {
    setShowMobileSidebar(!showMobileSidebar);
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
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
                  {[
                    "John Smith",
                    "Maria Garcia",
                    "Alex Johnson",
                    "Sam Taylor",
                  ].map((name, i) => (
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
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case "news":
        return <NewsTab />;
      case "journalist":
        return <JournalistTab />;
      case "featured":
        return <div>featured</div>;
      default:
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>
            <p>Select a menu item to view content</p>
          </div>
        );
    }
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Top nav bar - visible only on mobile */}
      <div className="md:hidden bg-gray-800 text-white p-4 flex items-center justify-between">
        <div className="flex items-center">
          <div className="text-lg font-bold">GNEWS Admin</div>
        </div>
        <button onClick={toggleMobileSidebar} className="p-2">
          <Menu className="h-6 w-6" />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - for desktop */}
        <div
          className={`bg-gray-800 text-white hidden md:flex flex-col ${
            collapsed ? "w-16" : "w-64"
          } transition-all duration-200`}
        >
          <div className="p-4 flex items-center">
            {!collapsed && (
              <div className="text-lg font-bold flex-1">GNEWS Admin</div>
            )}
            <button onClick={toggleSidebar} className="p-1">
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="flex-1 py-4">
            <SidebarItem
              icon={<LayoutDashboard className="h-5 w-5" />}
              title="Dashboard"
              collapsed={collapsed}
              active={activeTab === "dashboard"}
              onClick={() => setActiveTab("dashboard")}
            />
            <SidebarItem
              icon={<Newspaper className="h-5 w-5" />}
              title="News"
              collapsed={collapsed}
              active={activeTab === "news"}
              onClick={() => setActiveTab("news")}
            />
            <SidebarItem
              icon={<Users className="h-5 w-5" />}
              title="Journalist"
              collapsed={collapsed}
              active={activeTab === "journalist"}
              onClick={() => setActiveTab("journalist")}
            />
          </nav>

          <div className="p-4">
            <SidebarItem
              icon={<LogOut className="h-5 w-5" />}
              title="Logout"
              collapsed={collapsed}
              onClick={() => alert("Logout clicked")}
            />
          </div>
        </div>

        {/* Mobile sidebar overlay */}
        {showMobileSidebar && (
          <div
            className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
            onClick={toggleMobileSidebar}
          >
            <div
              className="h-full w-64 bg-gray-800 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 flex items-center">
                <div className="text-lg font-bold flex-1">GNEWS Admin</div>
                <button onClick={toggleMobileSidebar} className="p-1">
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 py-4">
                <SidebarItem
                  icon={<LayoutDashboard className="h-5 w-5" />}
                  title="Dashboard"
                  collapsed={false}
                  active={activeTab === "dashboard"}
                  onClick={() => {
                    setActiveTab("dashboard");
                    toggleMobileSidebar();
                  }}
                />
                <SidebarItem
                  icon={<Newspaper className="h-5 w-5" />}
                  title="News"
                  collapsed={false}
                  active={activeTab === "news"}
                  onClick={() => {
                    setActiveTab("news");
                    toggleMobileSidebar();
                  }}
                />
                <SidebarItem
                  icon={<Users className="h-5 w-5" />}
                  title="Journalist"
                  collapsed={false}
                  active={activeTab === "journalist"}
                  onClick={() => {
                    setActiveTab("journalist");
                    toggleMobileSidebar();
                  }}
                />
              </nav>

              <div className="p-4 mt-auto">
                <SidebarItem
                  icon={<LogOut className="h-5 w-5" />}
                  title="Logout"
                  collapsed={false}
                  onClick={() => alert("Logout clicked")}
                />
              </div>
            </div>
          </div>
        )}

        {/* Main content area */}
        <div className="flex-1 bg-gray-100 overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

type SidebarItemProps = {
  icon: React.ReactNode;
  title: string;
  collapsed: boolean;
  active?: boolean;
  onClick: () => void;
};

function SidebarItem({
  icon,
  title,
  collapsed,
  active = false,
  onClick,
}: SidebarItemProps) {
  return (
    <button
      className={`w-full flex items-center p-3 space-x-3 mb-1 ${
        active
          ? "bg-gray-700 text-white"
          : "text-gray-300 hover:bg-gray-700 hover:text-white"
      } rounded-md transition-colors ${collapsed ? "justify-center" : ""}`}
      onClick={onClick}
    >
      <div>{icon}</div>
      {!collapsed && <span>{title}</span>}
    </button>
  );
}

type StatCardProps = {
  title: string;
  value: string;
  bgColor: string;
  textColor: string;
};

function StatCard({ title, value, bgColor, textColor }: StatCardProps) {
  return (
    <div className={`${bgColor} ${textColor} p-6 rounded-lg shadow-sm`}>
      <h3 className="font-semibold text-lg">{title}</h3>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}
