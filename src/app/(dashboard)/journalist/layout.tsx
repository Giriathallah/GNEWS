"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Newspaper,
  LogOut,
  Menu,
  ChartBarStacked,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { logOut } from "@/actions/auth";

export default function JournalistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const pathname = usePathname();

  const toggleSidebar = () => setCollapsed(!collapsed);
  const toggleMobileSidebar = () => setShowMobileSidebar(!showMobileSidebar);

  const menuItems = [
    {
      title: "Dashboard",
      href: "/journalist",
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      title: "News",
      href: "/journalist/news",
      icon: <Newspaper className="h-5 w-5" />,
    },
    {
      title: "Categories",
      href: "/journalist/categories",
      icon: <ChartBarStacked className="h-5 w-5" />,
    },
    {
      title: "Tags",
      href: "/journalist/tags",
      icon: <Tags className="h-5 w-5" />,
    },
  ];

  return (
    <div className="h-screen flex flex-col">
      {/* Top nav for mobile */}
      <div className="md:hidden bg-gray-800 text-white p-4 flex items-center justify-between">
        <div className="text-lg font-bold">GNEWS Journalist</div>
        <button onClick={toggleMobileSidebar}>
          <Menu className="h-6 w-6" />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Desktop sidebar */}
        <div
          className={`bg-gray-800 text-white hidden md:flex flex-col transition-all duration-200 ${
            collapsed ? "w-16" : "w-64"
          }`}
        >
          <div className="p-4 flex items-center">
            {!collapsed && (
              <div className="text-lg font-bold flex-1">GNEWS Journalist</div>
            )}
            <button onClick={toggleSidebar}>
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>
          <nav className="flex-1 py-4">
            {menuItems.map((item) => (
              <SidebarItem
                key={item.title}
                icon={item.icon}
                title={item.title}
                href={item.href}
                collapsed={collapsed}
                active={pathname === item.href}
              />
            ))}
          </nav>
          <div className="p-4">
            <SidebarItem
              icon={<LogOut className="h-5 w-5" />}
              title="Logout"
              collapsed={collapsed}
              onClick={async () => await logOut()}
            />
          </div>
        </div>

        {/* Mobile sidebar */}
        {showMobileSidebar && (
          <div
            className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
            onClick={toggleMobileSidebar}
          >
            <div
              className="h-full w-64 bg-gray-800 text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 flex items-center justify-between">
                <div className="text-lg font-bold">GNEWS Journalist</div>
                <ChevronLeft
                  onClick={toggleMobileSidebar}
                  className="h-4 w-4"
                />
              </div>
              <nav className="flex-1 py-4">
                {menuItems.map((item) => (
                  <SidebarItem
                    key={item.title}
                    icon={item.icon}
                    title={item.title}
                    href={item.href}
                    collapsed={false}
                    active={pathname === item.href}
                    onClick={toggleMobileSidebar}
                  />
                ))}
              </nav>
              <div className="p-4 mt-auto">
                <SidebarItem
                  icon={<LogOut className="h-5 w-5" />}
                  title="Logout"
                  collapsed={false}
                  onClick={async () => await logOut()}
                />
              </div>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className=" flex-1 overflow-y-auto bg-background">
          <div className="p-6 max-w-7xl mx-auto w-full">{children}</div>
        </main>
        <Toaster />
      </div>
    </div>
  );
}

function SidebarItem({
  icon,
  title,
  href,
  collapsed,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  href?: string;
  collapsed: boolean;
  active?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <div
      className={`w-full flex items-center p-3 space-x-3 mb-1 ${
        active
          ? "bg-gray-700 text-white"
          : "text-gray-300 hover:bg-gray-700 hover:text-white"
      } rounded-md transition-colors ${collapsed ? "justify-center" : ""}`}
    >
      <div>{icon}</div>
      {!collapsed && <span>{title}</span>}
    </div>
  );

  return href ? (
    <Link href={href} onClick={onClick}>
      {content}
    </Link>
  ) : (
    <button onClick={onClick} className="w-full text-left">
      {content}
    </button>
  );
}
