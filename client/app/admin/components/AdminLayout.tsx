
"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

type Props = {
  adminId: number;
  title: string;
  onSignOut: () => void;
  children: ReactNode;
  roleLabel?: string;
  workspaceLabel?: string;
  dashboardHref?: string;
};

export default function AdminLayout({
  adminId,
  title,
  onSignOut,
  children,
  roleLabel = "Administrator",
  workspaceLabel = "City Operations",
  dashboardHref = "/admin/dashboard",
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-x-clip bg-[#f4f6fa] text-[#10182d] selection:bg-[#dce4f8] selection:text-[#17294f]">

      <AdminSidebar
  collapsed={false}
  mobileOpen={false}
  onClose={() => setMobileOpen(false)}
  onToggleCollapse={() => {}}
  onSignOut={onSignOut}
  roleLabel={roleLabel}
  dashboardHref={dashboardHref}
/>

      {/* Main content */}
      <div className="min-h-screen min-w-0 md:ml-[252px]">

        <AdminHeader
          adminId={adminId}
          title={title}
          mobileOpen={mobileOpen}
          onOpenMenu={() => setMobileOpen((value) => !value)}
          onSignOut={onSignOut}
          roleLabel={roleLabel}
          workspaceLabel={workspaceLabel}
        />

        <div className="mx-auto w-full max-w-[1800px] min-w-0 px-4 pb-28 pt-5 sm:px-6 sm:pt-7 md:pb-8 lg:px-9 lg:pt-8">

          {/* Page content */}
          <div className="min-w-0">
            {children}
          </div>

          {/* Footer */}
          <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#e5e9f0] px-1 py-5 text-center text-[11px] text-[#8a94a7] sm:flex-row sm:text-left">
            <p>
              <span className="font-semibold text-[#334d91]">
                UrbanSaathi
              </span>
              {" "}· Smart City Resource Management
            </p>

            <p className="font-medium text-[#8a94a7]">
              {roleLabel} workspace
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
