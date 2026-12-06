
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutCitizen } from "@/lib/citizen-api";

const titles: Record<string, string> = {
  "/citizen/dashboard": "Overview",
  "/citizen/report": "Report an issue",
  "/citizen/complaints": "My complaints",
  "/citizen/account": "Profile & Settings",
  "/citizen/profile": "Profile details",
  "/citizen/settings": "Security settings",
};

interface CitizenHeaderProps {
  title?: string;
  subtitle?: string;
  onToggleSidebar?: () => void;
}

export default function CitizenHeader({
  title,
  subtitle,
  onToggleSidebar,
}: CitizenHeaderProps) {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);

  const pageTitle = title || titles[pathname] || "Citizen Dashboard";

  return (
    <header className="sticky top-0 z-30 border-b border-[#eadfe7] bg-[#FFFCF7]/95 backdrop-blur-xl">
      <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

        {/* Left: Navigation and page title */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">

          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#eadfe7] text-[#49243F] transition hover:bg-[#f5edf2] lg:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              </svg>
            </button>
          )}

          {/* Brand */}
          <Link
            href="/citizen/dashboard"
            className="hidden shrink-0 items-center gap-2.5 sm:flex"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#49243F] text-[#F3DCA5]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 10.5 12 3l9 7.5M5.5 9v11h13V9M9 20v-6h6v6"
                />
              </svg>
            </div>

            <span className="text-[16px] font-extrabold tracking-tight text-[#49243F]">
              UrbanSaathi
            </span>
          </Link>

          <div className="hidden h-8 w-px bg-[#eadfe7] sm:block" />

          {/* Page information */}
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-bold text-[#291526] sm:text-base">
              {pageTitle}
            </h1>
            <p className="mt-0.5 hidden truncate text-[11px] text-[#927f8d] sm:block">
              {subtitle || "Your neighbourhood, your voice, your city."}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          <Link
            href="/citizen/report"
            className="hidden h-9 items-center gap-1.5 rounded-lg bg-[#49243F] px-3 text-xs font-semibold text-[#F3DCA5] transition hover:bg-[#291526] sm:inline-flex sm:px-4"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 5v14m-7-7h14"
              />
            </svg>
            <span className="hidden sm:inline">Report Issue</span>
            <span className="sm:hidden">Report</span>
          </Link>

          {/* Account menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-expanded={profileOpen}
              aria-label="Open account menu"
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                profileOpen
                  ? "border-[#c9adbd] bg-[#f5edf2]"
                  : "border-[#eadfe7] bg-white hover:bg-[#f8f1f5]"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5 text-[#49243F]"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                />
              </svg>
            </button>

            {profileOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close account menu"
                  onClick={() => setProfileOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />

                <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-[#eadfe7] bg-[#FFFCF7] p-2 shadow-xl shadow-[#291526]/10">
                  <div className="border-b border-[#eee4eb] px-3 py-2.5">
                    <p className="text-sm font-bold text-[#291526]">
                      Citizen Account
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#927f8d]">
                      Manage your account
                    </p>
                  </div>

                  <div className="space-y-0.5 py-2">
                    <Link
                      href="/citizen/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#594653] transition hover:bg-[#f5edf2] hover:text-[#49243F]"
                    >
                      <span>Profile</span>
                    </Link>

                    <Link
                      href="/citizen/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#594653] transition hover:bg-[#f5edf2] hover:text-[#49243F]"
                    >
                      <span>Settings</span>
                    </Link>

                    <Link
                      href="/citizen/complaints"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#594653] transition hover:bg-[#f5edf2] hover:text-[#49243F]"
                    >
                      <span>My Complaints</span>
                    </Link>
                  </div>

                  <div className="border-t border-[#eee4eb] pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        void logoutCitizen();
                      }}
                      className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#a34b55] transition hover:bg-[#fff0f0]"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile subtitle */}
      <div className="border-t border-[#eee4eb] px-4 py-2 sm:hidden">
        <p className="truncate text-[11px] text-[#927f8d]">
          {subtitle || "Your neighbourhood, your voice, your city."}
        </p>
      </div>
    </header>
  );
}
