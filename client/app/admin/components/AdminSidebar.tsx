
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
  onSignOut?: () => void;
  onHelp?: () => void;
  onContactDeveloper?: () => void;
  roleLabel?: string;
  dashboardHref?: string;
};

type NavigationItem = {
  label: string;
  shortLabel: string;
  href: string;
  icon: string;
};

export default function AdminSidebar({
  collapsed,
  onClose,
  onToggleCollapse,
  onSignOut,
  onHelp,
  onContactDeveloper,
  roleLabel = "Administrator",
  dashboardHref = "/admin/dashboard",
}: Props) {
  const pathname = usePathname();
  const isEmployee = roleLabel === "Employee";

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setConfirmSignOut(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const navigation: NavigationItem[] = isEmployee
    ? [
        {
          label: "Overview",
          shortLabel: "Overview",
          href: dashboardHref,
          icon: "◫",
        },
        {
          label: "Department Complaints",
          shortLabel: "Complaints",
          href: "/admin/complaints",
          icon: "▤",
        },
      ]
    : [
        {
          label: "Overview",
          shortLabel: "Overview",
          href: dashboardHref,
          icon: "◫",
        },
        {
          label: "Complaint Management",
          shortLabel: "Complaints",
          href: "/admin/complaints",
          icon: "▤",
        },
        {
          label: "Citizen Management",
          shortLabel: "Citizens",
          href: "/admin/citizens",
          icon: "♙",
        },
        {
          label: "Worker Management",
          shortLabel: "Workers",
          href: "/admin/workers",
          icon: "♧",
        },
        {
          label: "Department Management",
          shortLabel: "Departments",
          href: "/admin/departments",
          icon: "⌘",
        },
        {
          label: "Reports & Analytics",
          shortLabel: "Reports",
          href: "/admin/reports",
          icon: "▥",
        },
      ];

  const isActive = (item: NavigationItem) => {
    if (item.href === dashboardHref) {
      return pathname === dashboardHref;
    }

    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const handleSignOut = () => {
    setConfirmSignOut(false);
    onSignOut?.();
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        aria-label={`${roleLabel} navigation`}
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[#26334e] bg-[#0c1428] text-white transition-[width] duration-300 md:flex ${
          collapsed ? "w-[82px]" : "w-[252px]"
        }`}
      >
        {/* Brand / sidebar toggle */}
        <div
          className={`flex h-[82px] shrink-0 items-center border-b border-white/[0.07] ${
            collapsed ? "justify-center px-3" : "px-6"
          }`}
        >
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Toggle sidebar"
            aria-expanded={!collapsed}
            title="Toggle sidebar"
            className={`group flex min-w-0 items-center rounded-xl transition hover:bg-white/[0.05] ${
              collapsed ? "justify-center p-2" : "w-full gap-3 p-1"
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c5a66b]/40 bg-[#c5a66b]/10 text-xl font-bold text-[#d8bd85] transition group-hover:bg-[#c5a66b]/20">
              U
            </span>

            {!collapsed && (
              <span className="min-w-0 text-left">
                <span className="block text-[17px] font-bold tracking-tight text-white">
                  UrbanSaathi
                </span>
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9ba9c3]">
                  City operations
                </span>
              </span>
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav
          className={`flex-1 space-y-2 overflow-y-auto py-8 ${
            collapsed ? "px-3" : "px-4"
          }`}
        >
          {!collapsed && (
            <p className="mb-5 px-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#71809c]">
              Workspace
            </p>
          )}

          {navigation.map((item) => {
            const active = isActive(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                className={`group relative flex min-h-[48px] items-center rounded-xl transition-all duration-200 ${
                  collapsed
                    ? "justify-center px-2"
                    : "gap-3 px-3.5"
                } ${
                  active
                    ? "border border-[#c5a66b]/20 bg-[#c5a66b]/10 text-[#e6ce9b]"
                    : "border border-transparent text-[#a5b0c5] hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                {active && (
                  <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#c5a66b]" />
                )}

                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg transition-colors ${
                    active
                      ? "bg-[#c5a66b]/15 text-[#e6ce9b]"
                      : "bg-white/[0.05] text-[#91a0ba] group-hover:bg-white/10 group-hover:text-white"
                  }`}
                >
                  {item.icon}
                </span>

                {!collapsed && (
                  <>
                    <span className="text-[12px] font-semibold tracking-[0.01em]">
                      {item.label}
                    </span>

                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#c5a66b]" />
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Workspace profile and actions */}
        <div
          className={`relative shrink-0 border-t border-white/[0.07] ${
            collapsed ? "p-3" : "p-5"
          }`}
          ref={menuRef}
        >
          <div
            className={`flex items-center rounded-xl border border-white/[0.07] bg-white/[0.035] ${
              collapsed ? "justify-center p-2" : "gap-3 p-3"
            }`}
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#334d91]/30 text-sm font-bold text-[#a9bdf1]"
              title={roleLabel}
            >
              {isEmployee ? "E" : "A"}
            </span>

            {!collapsed && (
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-white">
                  {isEmployee ? "Employee workspace" : "Admin workspace"}
                </span>
                <span className="mt-1 block text-[10px] text-[#8290aa]">
                  Secure access
                </span>
              </span>
            )}

            <button
              type="button"
              aria-label="Workspace options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title="Workspace options"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#a5b0c5] transition hover:bg-white/10 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <circle cx="5" cy="12" r="1.7" />
                <circle cx="12" cy="12" r="1.7" />
                <circle cx="19" cy="12" r="1.7" />
              </svg>
            </button>
          </div>

          {menuOpen && (
            <div
              role="menu"
              className={`absolute bottom-full z-50 mb-3 w-56 overflow-hidden rounded-2xl border border-[#26334e] bg-[#101b33] p-1.5 shadow-[0_16px_45px_-18px_rgba(0,0,0,0.65)] ${
                collapsed ? "left-full ml-2" : "right-5"
              }`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onHelp?.();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-[#d5deed] transition hover:bg-white/[0.07]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#334d91]/30 text-[#a9bdf1]">
                  ?
                </span>
                Help
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onContactDeveloper?.();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-[#d5deed] transition hover:bg-white/[0.07]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c5a66b]/10 text-[#d8bd85]">
                  ✉
                </span>
                Contact developer
              </button>

              <div className="my-1 border-t border-white/[0.08]" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmSignOut(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10">
                  ↪
                </span>
                Sign out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#26334e] bg-[#0c1428]/95 px-1 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-12px_35px_-18px_rgba(0,0,0,0.55)] backdrop-blur-xl md:hidden"
      >
        <div
          className={`mx-auto grid max-w-2xl ${
            navigation.length > 4 ? "grid-cols-6" : "grid-cols-2"
          }`}
        >
          {navigation.map((item) => {
            const active = isActive(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                aria-label={item.label}
                className={`relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 transition-colors ${
                  active
                    ? "text-[#e6ce9b]"
                    : "text-[#8795ae] active:text-white"
                }`}
              >
                {active && (
                  <span className="absolute -top-2 h-[2px] w-7 rounded-full bg-[#c5a66b]" />
                )}

                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-lg ${
                    active ? "bg-[#c5a66b]/10" : ""
                  }`}
                >
                  {item.icon}
                </span>

                <span className="w-full truncate text-center text-[9px] font-semibold">
                  {item.shortLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Sign-out confirmation */}
      {confirmSignOut && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#10182d]/60 p-4 backdrop-blur-sm"
          onClick={() => setConfirmSignOut(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="sidebar-logout-title"
            aria-describedby="sidebar-logout-description"
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path
                  d="M10 17l5-5-5-5M15 12H3m9-7h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2
              id="sidebar-logout-title"
              className="mt-4 text-lg font-bold text-[#10182d]"
            >
              Are you sure you want to log out?
            </h2>

            <p
              id="sidebar-logout-description"
              className="mt-2 text-sm leading-6 text-slate-500"
            >
              You will be signed out of your UrbanSaathi account.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmSignOut(false)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={!onSignOut}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Yes, Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
