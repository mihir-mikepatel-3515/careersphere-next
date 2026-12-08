
"use client";

import { Suspense } from "react";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  UserRound,
  FileText,
  BriefcaseBusiness,
  Bookmark,
  ClipboardList,
  Globe,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ChevronDown,
  Sparkles,
  CircleHelp,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        href: "/candidate/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "My Profile",
        href: "/candidate/profile",
        icon: UserRound,
      },
    ],
  },
  {
    title: "CAREER TOOLS",
    items: [
      {
        label: "AI Resume Builder",
        href: "/candidate/resume",
        icon: FileText,
      },
      {
        label: "Find Jobs",
        href: "/candidate/jobs",
        icon: BriefcaseBusiness,
      },
      {
        label: "Saved Jobs",
        href: "/candidate/jobs?tab=saved",
        icon: Bookmark,
      },
      {
        label: "Applications",
        href: "/candidate/applications",
        icon: ClipboardList,
      },
      {
        label: "My Portfolio",
        href: "/candidate/portfolio",
        icon: Globe,
      },
    ],
  },
];

function CandidateShellContent({ children }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className="cs-dashboard">
      {sidebarOpen && (
        <button
          className="cs-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`cs-sidebar ${sidebarOpen ? "cs-sidebar-open" : ""}`}
      >
        <div className="cs-sidebar-brand">
          <Link href="/" className="cs-brand-logo" onClick={closeSidebar}>
            <span className="cs-brand-icon">
              <Sparkles size={21} />
            </span>
            <span>
              Career<span>Sphere</span>
            </span>
          </Link>

          <button
            className="cs-mobile-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="cs-workspace-label">
          CANDIDATE WORKSPACE
        </div>

        <nav className="cs-sidebar-nav">
          {navigation.map((group) => (
            <div className="cs-nav-group" key={group.title}>
              <p className="cs-nav-heading">{group.title}</p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href === "/candidate/dashboard" &&
                    pathname === "/candidate");

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={closeSidebar}
                    className={`cs-nav-link ${
                      isActive ? "cs-nav-active" : ""
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="cs-sidebar-bottom">
          <Link
            href="/candidate/profile"
            className="cs-nav-link"
            onClick={closeSidebar}
          >
            <Settings size={19} />
            <span>Settings</span>
          </Link>

          <Link
            href="/"
            className="cs-nav-link cs-logout-link"
            onClick={closeSidebar}
          >
            <LogOut size={19} />
            <span>Back to Website</span>
          </Link>

          <div className="cs-sidebar-help">
            <div className="cs-help-icon">
              <CircleHelp size={20} />
            </div>
            <strong>Need help?</strong>
            <p>Our support team is here for you.</p>
            <Link href="/contact" onClick={closeSidebar}>
              Contact Support
            </Link>
          </div>
        </div>
      </aside>

      <div className="cs-dashboard-main">
        <header className="cs-topbar">
          <div className="cs-topbar-left">
            <button
              className="cs-mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div className="cs-breadcrumb">
              <span>Workspace</span>
              <span className="cs-breadcrumb-divider">/</span>
              <strong>
                {pathname.split("/").filter(Boolean).pop() === "dashboard"
                  ? "Dashboard"
                  : pathname.split("/").filter(Boolean).pop()?.replaceAll("-", " ") ||
                    "Dashboard"}
              </strong>
            </div>
          </div>

          <div className="cs-topbar-right">
            <label className="cs-header-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search..."
                aria-label="Search dashboard"
              />
              <kbd>⌘ K</kbd>
            </label>

            <button
              className="cs-notification-btn"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={20} />
              <span />
            </button>

            <div className="cs-header-profile">
              <div className="cs-avatar">MP</div>
              <div className="cs-header-profile-info">
                <strong>Mihir Patel</strong>
                <span>Candidate</span>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        <main className="cs-dashboard-content">
          {children}
        </main>
      </div>
    </div>
  );
}


export default function CandidateShell({ children }) {
  return (
    <Suspense fallback={<div style={{ padding: "24px" }}>Loading dashboard...</div>}>
      <CandidateShellContent>{children}</CandidateShellContent>
    </Suspense>
  );
}
