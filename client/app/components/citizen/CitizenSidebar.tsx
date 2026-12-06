
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutCitizen } from "@/lib/citizen-api";

const links = [
  { href: "/citizen/dashboard", label: "Home", fullLabel: "Overview", icon: "⌂" },
  { href: "/citizen/report", label: "Report", fullLabel: "Report issue", icon: "＋" },
  { href: "/citizen/complaints", label: "Complaints", fullLabel: "Complaints", icon: "▤" },
  { href: "/citizen/account", label: "Account", fullLabel: "Profile & Settings", icon: "◎" },
];

type CitizenSidebarProps = {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
};

export default function CitizenSidebar({
  collapsed = false,
  onToggleCollapse,
}: CitizenSidebarProps) {
  const pathname = usePathname();
  const [accountOpen, setAccountOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const desktopAccountRef = useRef<HTMLDivElement>(null);
  const mobileAccountRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) =>
    pathname === href ||
    (href === "/citizen/account" &&
      (pathname === "/citizen/profile" || pathname === "/citizen/settings"));

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !desktopAccountRef.current?.contains(target) &&
        !mobileAccountRef.current?.contains(target)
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

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <div
        className={`fixed inset-y-0 left-0 z-50 hidden border-r border-[#EAE0D2] bg-[#FFFCF7] shadow-sm transition-[width] duration-300 lg:block ${
          collapsed ? "w-[82px]" : "w-[252px]"
        }`}
      >
      <aside
        aria-label="Citizen navigation"
        className={`hidden h-full min-h-0 flex-col bg-[#FFFCF7] p-3 sm:p-4 lg:flex ${
          collapsed ? "lg:px-3" : ""
        }`}
      >
        <div
          className={`mb-5 flex items-center border-b border-[#EAE0D2] pb-4 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            href="/citizen/dashboard"
            title={collapsed ? "UrbanSaathi Citizen Panel" : undefined}
            className="flex min-w-0 items-center gap-2.5"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#49243F] to-[#291526] text-lg font-black text-[#F3DCA5]">
              U
            </span>
            <span className={collapsed ? "lg:hidden" : ""}>
              <strong className="block text-base font-black text-[#352033]">
                UrbanSaathi
              </strong>
              <small className="text-[11px] font-bold uppercase tracking-wider text-[#A17B43]">
                Citizen Panel
              </small>
            </span>
          </Link>
        </div>

        {onToggleCollapse && (
          <button
  type="button"
  onClick={onToggleCollapse}
  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
  title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
  className="mb-5 mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE0D2] bg-white text-[#79546F] text-xl font-semibold transition-all duration-200 hover:bg-[#F7F0E8] hover:scale-105"
>
  {collapsed ? "☰" : "×"}
</button>
        )}

        <p
          className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A18D9C] ${
            collapsed ? "lg:hidden" : ""
          }`}
        >
          Menu
        </p>

        <nav className="space-y-1.5" aria-label="Citizen navigation links">
          {links.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.fullLabel : undefined}
                aria-current={active ? "page" : undefined}
                className={`group flex min-h-11 items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${
                  active
                    ? "border-[#E5D3A9] bg-[#F3EBDD] font-bold text-[#49243F]"
                    : "border-transparent font-semibold text-[#756574] hover:border-[#EAE0D2] hover:bg-[#F7F0E8]"
                } ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-base ${
                    active
                      ? "bg-[#49243F] text-[#F3DCA5]"
                      : "bg-[#F0E8EF] text-[#79546F]"
                  }`}
                >
                  {item.icon}
                </span>
                <span className={`min-w-0 truncate ${collapsed ? "lg:hidden" : ""}`}>
                  {item.fullLabel}
                </span>
                {active && (
                  <span
                    className={`ml-auto h-2 w-2 rounded-full bg-[#B18B4C] ${
                      collapsed ? "lg:hidden" : ""
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-5">
          {!collapsed && (
            <div className="mb-3 rounded-2xl border border-[#E7D9BC] bg-gradient-to-br from-[#F5EEDC] to-[#FBF6EA] p-3.5 text-xs">
              <p className="font-bold text-[#49243F]">
                ● Civic Companion Active
              </p>
              <p className="mt-2 leading-5 text-[#786653]">
                Every complaint logged directly supports municipal field teams.
              </p>
            </div>
          )}

          <div className="relative border-t border-[#EAE0D2] pt-3" ref={desktopAccountRef}>
            {accountOpen && (
              <div
                role="menu"
                className="absolute bottom-[calc(100%+10px)] left-0 z-[80] w-[220px] rounded-2xl border border-[#E7D9BC] bg-[#FFFCF7] p-1.5 shadow-xl"
              >
                <Link
                  href="/citizen/account"
                  role="menuitem"
                  onClick={() => setAccountOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#756574] hover:bg-[#F7F0E8]"
                >
                  ◎ Profile & Settings
                </Link>
                <Link
                  href="/citizen/profile"
                  role="menuitem"
                  onClick={() => setAccountOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#756574] hover:bg-[#F7F0E8]"
                >
                  ◉ Personal profile
                </Link>
                <div className="my-1 border-t border-[#EAE0D2]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    setConfirmLogout(true);
                  }}
                  className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#B4232F] hover:bg-[#FDEBEC]"
                >
                  ↪ Log out
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              title="Account options"
              className={`flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[#F7F0E8] ${
                collapsed ? "lg:justify-center" : ""
              }`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#E5D3A9] bg-[#49243F] text-sm font-black text-[#F3DCA5]">
                C
              </span>
              <span className={`min-w-0 flex-1 ${collapsed ? "lg:hidden" : ""}`}>
                <span className="block text-xs font-bold text-[#49243F]">
                  Citizen account
                </span>
                <span className="block text-[10px] text-[#927D8D]">
                  Account options
                </span>
              </span>
              <span className={`text-lg text-[#927D8D] ${collapsed ? "lg:hidden" : ""}`}>
                ⋯
              </span>
            </button>
          </div>
        </div>
      </aside>
      </div>

      {/* FLOATING MOBILE REPORT BUTTON */}
      <Link
        href="/citizen/report"
        aria-label="Report a civic issue"
        className="fixed bottom-[calc(5.8rem+env(safe-area-inset-bottom))] right-4 z-[61] inline-flex h-14 items-center gap-2 rounded-full bg-[#49243F] px-5 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(73,36,63,0.3)] transition hover:bg-[#291526] active:scale-95 lg:hidden"
      >
        <span className="text-2xl leading-none">＋</span>
        <span>Report</span>
      </Link>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        aria-label="Mobile citizen navigation"
        className="fixed inset-x-0 bottom-0 z-[60] border-t border-[#EAE0D2] bg-[#FFFCF7]/95 px-2 pt-2 shadow-[0_-8px_30px_rgba(41,21,38,0.08)] backdrop-blur-xl pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="mx-auto flex max-w-xl items-center justify-around gap-1">
          {links.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition ${
                  active ? "text-[#49243F]" : "text-[#927D8D]"
                }`}
              >
                <span
                  className={`grid h-8 w-10 place-items-center rounded-xl text-xl ${
                    active
                      ? "bg-[#F3EBDD] text-[#49243F]"
                      : "text-[#927D8D]"
                  }`}
                >
                  {item.icon}
                </span>
                <span
                  className={`max-w-full truncate text-[10px] ${
                    active ? "font-extrabold" : "font-semibold"
                  }`}
                >
                  {item.label}
                </span>
                {active && (
                  <span className="h-1 w-1 rounded-full bg-[#B18B4C]" />
                )}
              </Link>
            );
          })}

          <div className="relative flex min-w-0 flex-1 justify-center" ref={mobileAccountRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              className={`flex w-full flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 ${
                accountOpen ? "text-[#49243F]" : "text-[#927D8D]"
              }`}
            >
              <span className="grid h-8 w-10 place-items-center rounded-xl text-xl">
                ⋯
              </span>
              <span className="text-[10px] font-semibold">More</span>
            </button>

            {accountOpen && (
              <div
                role="menu"
                className="absolute bottom-[calc(100%+14px)] right-0 z-[80] w-[210px] rounded-2xl border border-[#E7D9BC] bg-[#FFFCF7] p-1.5 shadow-xl"
              >
                <Link
                  href="/citizen/account"
                  role="menuitem"
                  onClick={() => setAccountOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm font-semibold text-[#756574] hover:bg-[#F7F0E8]"
                >
                  ◎ Profile & Settings
                </Link>
                <Link
                  href="/citizen/profile"
                  role="menuitem"
                  onClick={() => setAccountOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm font-semibold text-[#756574] hover:bg-[#F7F0E8]"
                >
                  ◉ Personal profile
                </Link>
                <div className="my-1 border-t border-[#EAE0D2]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountOpen(false);
                    setConfirmLogout(true);
                  }}
                  className="w-full rounded-xl px-3 py-3 text-left text-sm font-bold text-[#B4232F] hover:bg-[#FDEBEC]"
                >
                  ↪ Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* LOGOUT CONFIRMATION */}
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
              className="w-full max-w-[400px] rounded-2xl border border-[#F1C7CB] bg-[#FFFCF7] p-6 shadow-2xl"
            >
              <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-[#FDEBEC] text-[#B4232F]">
                <span className="text-2xl">↪</span>
              </div>
              <h2
                id="citizen-logout-title"
                className="text-lg font-extrabold text-[#352033]"
              >
                Are you sure you want to log out?
              </h2>
              <p
                id="citizen-logout-description"
                className="mt-2 text-sm leading-6 text-[#786B78]"
              >
                You will be signed out of your UrbanSaathi citizen account.
              </p>
              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmLogout(false)}
                  className="rounded-xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm font-semibold text-[#756574] hover:bg-[#F7F0E8]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void logoutCitizen()}
                  className="rounded-xl bg-[#B4232F] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#8F1D27]"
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
