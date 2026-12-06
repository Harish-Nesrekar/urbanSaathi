"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutCitizen } from "@/lib/citizen-api";

const links = [
  { href: "/citizen/dashboard", label: "Overview", icon: "⌂" },
  { href: "/citizen/report", label: "Report issue", icon: "＋" },
  { href: "/citizen/complaints", label: "Complaints", icon: "▤" },
  { href: "/citizen/account", label: "Profile & Settings", icon: "◎" },
];

type CitizenSidebarProps = {
  onClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
};

export default function CitizenSidebar({
  onClose,
  collapsed = false,
  onToggleCollapse,
}: CitizenSidebarProps) {
  const pathname = usePathname();
  const [accountOpen, setAccountOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target as Node)
      ) {
        setAccountOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setConfirmLogout(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isActive = (href: string) =>
    pathname === href ||
    (href === "/citizen/account" &&
      (pathname === "/citizen/profile" || pathname === "/citizen/settings"));

  return (
    <>
      <aside
        aria-label="Citizen navigation"
        className={`flex h-full min-h-0 flex-col bg-[#FFFCF7] p-3 sm:p-4 ${
          collapsed ? "lg:px-3" : ""
        }`}
      >
        {/* Brand */}
        <div
          className={`mb-5 flex items-center border-b border-[#EAE0D2] pb-4 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            href="/citizen/dashboard"
            onClick={onClose}
            title={collapsed ? "UrbanSaathi — Citizen Panel" : undefined}
            className={`flex min-w-0 items-center gap-2.5 rounded-xl transition hover:opacity-90 ${
              collapsed ? "lg:justify-center" : ""
            }`}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#49243F] to-[#291526] text-lg font-black text-[#F3DCA5] shadow-sm">
              U
            </span>
            <span className={collapsed ? "lg:hidden" : ""}>
              <strong className="block truncate text-base font-black text-[#352033]">
                UrbanSaathi
              </strong>
              <small className="block text-[11px] font-bold uppercase tracking-wider text-[#A17B43]">
                Citizen Panel
              </small>
            </span>
          </Link>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-[#927D8D] transition hover:bg-[#F1E9EF] hover:text-[#49243F] lg:hidden"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sidebar toggle: centered on desktop */}
        {onToggleCollapse && (
          <div className="mb-5 hidden w-full justify-center lg:flex">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Close sidebar"}
              aria-expanded={!collapsed}
              title={collapsed ? "Expand sidebar" : "Close sidebar"}
              className="grid h-12 w-12 place-items-center rounded-xl border border-[#EAE0D2] bg-white text-[#79546F] shadow-sm transition hover:border-[#DCC89D] hover:bg-[#F7F0E8] hover:text-[#49243F]"
            >
              {collapsed ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7h16M4 12h16M4 17h16"
                  />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M18 6 6 18M6 6l12 12"
                  />
                </svg>
              )}
            </button>
          </div>
        )}

        <p
          className={`mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A18D9C] ${
            collapsed ? "lg:hidden" : ""
          }`}
        >
          Menu
        </p>

        <nav aria-label="Citizen navigation links" className="space-y-1.5">
          {links.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                title={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={`group flex min-h-11 items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-all duration-200 ${
                  active
                    ? "border-[#E5D3A9] bg-[#F3EBDD] font-bold text-[#49243F] shadow-sm"
                    : "border-transparent font-semibold text-[#756574] hover:border-[#EAE0D2] hover:bg-[#F7F0E8] hover:text-[#49243F]"
                } ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-base transition ${
                    active
                      ? "bg-[#49243F] text-[#F3DCA5] shadow-sm"
                      : "bg-[#F0E8EF] text-[#79546F] group-hover:bg-[#E9DCE7]"
                  }`}
                >
                  {item.icon}
                </span>
                <span className={`min-w-0 truncate ${collapsed ? "lg:hidden" : ""}`}>
                  {item.label}
                </span>
                {active && (
                  <span
                    className={`ml-auto h-2 w-2 shrink-0 rounded-full bg-[#B18B4C] ${
                      collapsed ? "lg:hidden" : ""
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer and account menu */}
        <div className="mt-auto pt-5">
          <div
            className={`mb-3 rounded-2xl border border-[#E7D9BC] bg-gradient-to-br from-[#F5EEDC] to-[#FBF6EA] p-3.5 text-xs ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#A17B43]" />
              <p className="font-bold text-[#49243F]">Civic Companion Active</p>
            </div>
            <p className="mt-2 leading-5 text-[#786653]">
              Every complaint logged directly supports municipal field teams.
            </p>
          </div>

          <div className="relative border-t border-[#EAE0D2] pt-3" ref={accountRef}>
            {accountOpen && (
              <div
                role="menu"
                className={`absolute bottom-[calc(100%+10px)] z-[70] w-[220px] overflow-hidden rounded-2xl border border-[#E7D9BC] bg-[#FFFCF7] p-1.5 shadow-xl shadow-[#291526]/15 ${
                  collapsed ? "left-[calc(100%+10px)]" : "left-0"
                }`}
              >
                <Link
                  href="/citizen/account"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    onClose?.();
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#756574] transition hover:bg-[#F7F0E8] hover:text-[#49243F]"
                >
                  <span>◎</span> Profile & Settings
                </Link>
                <Link
                  href="/citizen/profile"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    onClose?.();
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#756574] transition hover:bg-[#F7F0E8] hover:text-[#49243F]"
                >
                  <span>◉</span> Personal profile
                </Link>
                <div className="my-1.5 border-t border-[#EAE0D2]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    setConfirmLogout(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#914C50] transition hover:bg-[#F9EEEE] hover:text-[#79373D]"
                >
                  <span>↪</span> Log out
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              title={collapsed ? "Account options" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl border border-transparent p-2 text-left transition hover:border-[#EAE0D2] hover:bg-[#F7F0E8] ${
                collapsed ? "lg:justify-center lg:px-0" : ""
              }`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#E5D3A9] bg-gradient-to-br from-[#49243F] to-[#291526] text-sm font-black text-[#F3DCA5]">
                C
              </span>
              <span className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
                <span className="block truncate text-xs font-bold text-[#49243F]">
                  Citizen account
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-[#927D8D]">
                  Account options
                </span>
              </span>
              <span className={`text-lg leading-none text-[#927D8D] ${collapsed ? "lg:hidden" : ""}`}>
                ⋯
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Logout confirmation: portal keeps the dialog centred in the viewport */}
      {confirmLogout &&
        typeof document !== "undefined" &&
        createPortal(
        <div
          className="fixed inset-0 z-[1000] flex min-h-screen items-center justify-center bg-[#291526]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setConfirmLogout(false);
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="citizen-logout-title"
            aria-describedby="citizen-logout-description"
            className="w-full max-w-[400px] rounded-2xl border border-[#E7D9BC] bg-[#FFFCF7] p-6 shadow-2xl"
          >
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-[#F9EEEE] text-[#914C50]">
              <span className="text-xl">↪</span>
            </div>
            <h2 id="citizen-logout-title" className="text-lg font-extrabold text-[#352033]">
              Are you sure you want to log out?
            </h2>
            <p id="citizen-logout-description" className="mt-2 text-sm leading-6 text-[#786B78]">
              You will be signed out of your UrbanSaathi citizen account.
            </p>
            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="rounded-xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm font-semibold text-[#756574] transition hover:bg-[#F7F0E8]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void logoutCitizen()}
                className="rounded-xl bg-[#914C50] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#79373D]"
              >
                Yes, log out
              </button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </>
  );
}
