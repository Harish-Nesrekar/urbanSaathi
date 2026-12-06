
"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  adminId: number;
  title: string;
  mobileOpen: boolean;
  onOpenMenu: () => void;
  onSignOut: () => void;
  onHelp?: () => void;
  onContactDeveloper?: () => void;
  roleLabel?: string;
  workspaceLabel?: string;
};

export default function AdminHeader({
  title,
  mobileOpen,
  onOpenMenu,
  onSignOut,
  onHelp,
  onContactDeveloper,
  workspaceLabel = "City Operations",
}: Props) {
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

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#e7eaf0] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[68px] w-full max-w-[1800px] items-center justify-between gap-3 px-4 py-3 sm:min-h-[76px] sm:px-6 lg:px-9">

          <div className="flex min-w-0 items-center gap-3">
            {/* Hamburger menu */}
            <div className="relative md:hidden" ref={menuRef}>
              <button
                type="button"
                aria-label="Open menu"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => {
                  setMenuOpen((value) => !value);
                  onOpenMenu();
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e5e9f0] bg-white text-[#243653] transition hover:bg-[#f4f6fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#334d91]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    d="M4 7h16M4 12h16M4 17h16"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-12 z-50 w-56 overflow-hidden rounded-2xl border border-[#e5e9f0] bg-white p-1.5 shadow-[0_16px_45px_-18px_rgba(16,24,45,0.28)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onHelp?.();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-[#243653] transition hover:bg-[#f4f6fa]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eef2fa] text-[#334d91]">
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
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-[#243653] transition hover:bg-[#f4f6fa]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#faf5e9] text-[#92723d]">
                      ✉
                    </span>
                    Contact Developer
                  </button>

                  <div className="my-1 border-t border-[#edf0f5]" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmSignOut(true);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50">
                      ↪
                    </span>
                    Sign out
                  </button>
                </div>
              )}
            </div>

            {/* Page title */}
            <div className="min-w-0">
              <div className="mb-1 hidden items-center gap-2 sm:flex">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#334d91]">
                  UrbanSaathi
                </span>

                <span className="text-[#c5a66b]">/</span>

                <span className="truncate text-[10px] font-medium uppercase tracking-[0.12em] text-[#8993a5]">
                  {workspaceLabel}
                </span>
              </div>

              <h1 className="truncate text-lg font-bold tracking-tight text-[#10182d] sm:text-[21px]">
                {title}
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Sign-out confirmation */}
      {confirmSignOut && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#10182d]/50 p-4 backdrop-blur-sm"
          onClick={() => setConfirmSignOut(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            aria-describedby="logout-description"
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              ↪
            </div>

            <h2
              id="logout-title"
              className="mt-4 text-lg font-bold text-[#10182d]"
            >
              Are you sure you want to log out?
            </h2>

            <p
              id="logout-description"
              className="mt-2 text-sm leading-6 text-slate-500"
            >
              You will be signed out of your UrbanSaathi admin account.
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
                onClick={() => {
                  setConfirmSignOut(false);
                  onSignOut();
                }}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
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
