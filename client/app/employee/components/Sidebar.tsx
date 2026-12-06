"use client";



import {

  Dispatch,

  ReactNode,

  SetStateAction,

  useEffect,

  useRef,

  useState,

} from "react";

import Link from "next/link";

import { usePathname, useRouter } from "next/navigation";

import { API_BASE } from "../utils";



type SidebarProps = {

  sidebarOpen: boolean;

  setSidebarOpen: Dispatch<SetStateAction<boolean>>;

  sidebarCollapsed: boolean;

  setSidebarCollapsed: Dispatch<SetStateAction<boolean>>;

  departmentName: string;

  employeeName: string;

  setActiveTab?: Dispatch<SetStateAction<"ALL" | "PENDING" | "IN_PROGRESS" | "RESOLVED">>;

  activeTab?: "ALL" | "PENDING" | "IN_PROGRESS" | "RESOLVED";

  onHelp?: () => void;

  onContactDeveloper?: () => void;

};



const Icon = ({ children }: { children: ReactNode }) => (

  <svg

    viewBox="0 0 24 24"

    width="20"

    height="20"

    fill="none"

    stroke="currentColor"

    strokeWidth="1.8"

    strokeLinecap="round"

    strokeLinejoin="round"

    aria-hidden="true"

  >

    {children}

  </svg>

);



const navigation = [
  {
    label: "Dashboard",
    href: "/employee/dashboard",
    icon: (
      <Icon>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </Icon>
    ),
  },

  {

    label: "All complaints",

    href: "/employee/complaints",

    icon: (

      <Icon>

        <path d="M8 5h13M8 12h13M8 19h13" />

        <circle cx="3.5" cy="5" r=".5" />

        <circle cx="3.5" cy="12" r=".5" />

        <circle cx="3.5" cy="19" r=".5" />

      </Icon>

    ),

  },

  {

    label: "Needs action",

    href: "/employee/complaints/pending",

    icon: (

      <Icon>

        <circle cx="12" cy="12" r="9" />

        <path d="M12 7v5l3 2" />

      </Icon>

    ),

  },

  {

    label: "In progress",

    href: "/employee/complaints/in-progress",

    icon: (

      <Icon>

        <path d="M4 12a8 8 0 1 0 2.3-5.6" />

        <path d="M4 4v4h4M12 8v4l3 2" />

      </Icon>

    ),

  },

  {

    label: "Resolved",

    href: "/employee/complaints/resolved",

    icon: (

      <Icon>

        <circle cx="12" cy="12" r="9" />

        <path d="m8 12 2.5 2.5L16 9" />

      </Icon>

    ),

  },

  {

    label: "Performance",

    href: "/employee/performance",

    icon: (

      <Icon>

        <path d="M4 19V5M4 19h17" />

        <path d="m7 15 4-4 3 2 6-7" />

      </Icon>

    ),

  },

  {

    label: "Notifications",

    href: "/employee/notifications",

    icon: (

      <Icon>

        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />

        <path d="M10 21h4" />

      </Icon>

    ),

  },

];



export default function Sidebar({

  sidebarOpen,

  setSidebarOpen,

  sidebarCollapsed,

  setSidebarCollapsed,

  departmentName,

  employeeName,

  onHelp,

  onContactDeveloper,

}: SidebarProps) {

  const pathname = usePathname();

  const router = useRouter();



  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const [signingOut, setSigningOut] = useState(false);



  const menuRef = useRef<HTMLDivElement>(null);



  const initial =

    employeeName?.trim().charAt(0).toUpperCase() || "E";



  const collapsedClass = sidebarCollapsed ? "lg:hidden" : "";






const normalizedPathname = pathname.replace(/\/+$/, "") || "/";



const isActive = (href: string) => {

  const normalizedHref = href.replace(/\/+$/, "") || "/";

  return normalizedPathname === normalizedHref;

};





  // Close dropdown on outside click and Escape.

  useEffect(() => {

    function handlePointerDown(event: MouseEvent) {

      if (

        menuRef.current &&

        !menuRef.current.contains(event.target as Node)

      ) {

        setUserMenuOpen(false);

      }

    }



    function handleEscape(event: KeyboardEvent) {

      if (event.key === "Escape") {

        setUserMenuOpen(false);

        setConfirmSignOut(false);

      }

    }



    document.addEventListener("mousedown", handlePointerDown);

    document.addEventListener("keydown", handleEscape);



    return () => {

      document.removeEventListener("mousedown", handlePointerDown);

      document.removeEventListener("keydown", handleEscape);

    };

  }, []);





  const handleHelp = () => {

    setUserMenuOpen(false);



    if (onHelp) {

      onHelp();

    } else {

      router.push("/employee/help");

    }

  };



  const handleContactDeveloper = () => {

    setUserMenuOpen(false);



    if (onContactDeveloper) {

      onContactDeveloper();

    } else {

      router.push("/employee/contact-developer");

    }

  };



  const handleSignOut = async () => {

    if (signingOut) return;



    setSigningOut(true);



    try {

      await fetch(`${API_BASE}/api/auth/logout`, {

        method: "POST",

        credentials: "include",

      });

    } catch {

      // Continue to the login page if the request fails.

    } finally {

      window.location.replace("/");

    }

  };



  return (

    <>

      {/* Mobile backdrop */}

      <div

        onClick={() => setSidebarOpen(false)}

        className={`fixed inset-0 z-40 bg-[#0B1428]/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${

          sidebarOpen

            ? "pointer-events-auto opacity-100"

            : "pointer-events-none opacity-0"

        }`}

        aria-hidden="true"

      />



      {/* Sidebar */}

      <aside

        aria-label="Employee navigation"

        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[min(280px,88vw)] flex-col overflow-y-auto overscroll-contain border-r border-[#263653] bg-[#111D32] px-3 py-5 text-white shadow-2xl transition-[transform,width] duration-300 ease-in-out lg:inset-y-0 lg:translate-x-0 lg:shadow-none ${

          sidebarOpen ? "translate-x-0" : "-translate-x-full"

        } ${

          sidebarCollapsed ? "lg:w-[82px]" : "lg:w-[252px]"

        }`}

      >

        {/* Brand */}

        <div className="border-b border-white/10 px-1 pb-5">

          <div
            className={`flex items-center gap-3 ${
              sidebarCollapsed ? "lg:justify-center" : ""
            }`}
          >

            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#8255E8] to-[#6334C5] text-xl font-extrabold text-white shadow-lg shadow-violet-950/30">

              U

            </div>
            <div className={`min-w-0 flex-1 ${collapsedClass}`}>
              <p className="truncate text-base font-extrabold tracking-tight">
                UrbanSaathi
              </p>
              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A78BFA]">
                Employee workspace
              </p>
            </div>


          </div>



          <p className={`mt-4 truncate px-2 text-[11px] text-slate-500 ${collapsedClass}`}>

            {departmentName || "Department"}

          </p>

        </div>



        {/* Sidebar collapse / expand control */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setSidebarCollapsed((previous) => !previous)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="group grid h-10 w-10 place-items-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            {sidebarCollapsed ? (
              <Icon>
                <path d="M4 6h16M4 12h16M4 18h16" />
              </Icon>
            ) : (
              <Icon>
                <path d="M18 6 6 18M6 6l12 12" />
              </Icon>
            )}
          </button>
        </div>

        {/* Workspace navigation */}

        <div className={`mb-3 mt-7 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500 ${collapsedClass}`}>

          Workspace

        </div>



        <nav

          className="flex flex-col gap-1.5"

          aria-label="Main navigation"

        >

          {navigation.map((item) => {

            const current = isActive(item.href);



            return (

              <Link

                key={item.href}

                href={item.href}

                title={sidebarCollapsed ? item.label : undefined}

                aria-current={current ? "page" : undefined}

                onClick={() => setSidebarOpen(false)}

                className={`group relative flex min-h-[45px] items-center gap-3 rounded-xl px-3 text-[13px] font-semibold transition-all duration-200 ${

                  current

                    ? "bg-[#7045CF]/20 text-white"

                    : "text-slate-400 hover:bg-white/[0.06] hover:text-white"

                } ${

                  sidebarCollapsed

                    ? "lg:justify-center lg:px-0"

                    : ""

                }`}

              >

                {current && (

                  <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#A78BFA]" />

                )}



                <span

                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors ${

                    current

                      ? "bg-[#7045CF] text-white shadow-md shadow-violet-950/30"

                      : "text-slate-400 group-hover:bg-white/10 group-hover:text-[#C4B5FD]"

                  }`}

                >

                  {item.icon}

                </span>



                <span className={`truncate ${collapsedClass}`}>

                  {item.label}

                </span>

              </Link>

            );

          })}

        </nav>



        {/* User account */}

        <div

          className="relative mt-auto border-t border-white/10 pt-4"

          ref={menuRef}

        >

          {/* Account menu */}

          {userMenuOpen && (

            <div

              className={`absolute bottom-[calc(100%+12px)] z-[70] w-[224px] overflow-hidden rounded-xl border border-[#34435D] bg-[#1B2941] p-1.5 shadow-2xl shadow-black/30 ${

                sidebarCollapsed

                  ? "left-[calc(100%+12px)]"

                  : "left-0"

              }`}

              role="menu"

            >

              <button

                type="button"

                role="menuitem"

                onClick={handleHelp}

                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-300 transition hover:bg-white/[0.07] hover:text-white"

              >

                <Icon>

                  <circle cx="12" cy="12" r="9" />

                  <path d="M9.6 9a2.5 2.5 0 1 1 4.5 1.5c-1 1-2.1 1.2-2.1 3" />

                  <path d="M12 17h.01" />

                </Icon>

                Help

              </button>



              <button

                type="button"

                role="menuitem"

                onClick={handleContactDeveloper}

                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-300 transition hover:bg-white/[0.07] hover:text-white"

              >

                <Icon>

                  <rect x="3" y="5" width="18" height="14" rx="2" />

                  <path d="m3 7 9 6 9-6" />

                </Icon>

                Contact developer

              </button>



              <div className="my-1.5 border-t border-white/10" />



              <button

                type="button"

                role="menuitem"

                onClick={() => {

                  setUserMenuOpen(false);

                  setConfirmSignOut(true);

                }}

                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"

              >

                <Icon>

                  <path d="M10 17l5-5-5-5M15 12H3" />

                  <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />

                </Icon>

                Sign out

              </button>

            </div>

          )}



          {/* Employee details */}

          <button

            type="button"

            onClick={() => setUserMenuOpen((previous) => !previous)}

            aria-expanded={userMenuOpen}

            aria-haspopup="menu"

            title={

              sidebarCollapsed

                ? `${employeeName} · ${departmentName}`

                : "Account options"

            }

            className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-white/[0.07] ${

              sidebarCollapsed

                ? "lg:justify-center lg:px-0"

                : ""

            }`}

          >

            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-violet-300/20 bg-gradient-to-br from-[#8053D9] to-[#4F37A3] text-sm font-bold text-white">

              {initial}

            </span>



            <span className={`min-w-0 flex-1 ${collapsedClass}`}>

              <span className="block truncate text-xs font-bold text-white">

                {employeeName || "Employee"}

              </span>

              <span className="mt-0.5 block truncate text-[10px] text-slate-400">

                {departmentName || "Department"}

              </span>

            </span>



            <span className={`text-lg leading-none text-slate-400 ${collapsedClass}`}>

              ⋯

            </span>

          </button>

        </div>

      </aside>



      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile employee navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#263653] bg-[#111D32]/[0.98] px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_24px_rgba(11,20,40,0.18)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5 gap-1">
          {[
            {
              label: "Home",
              href: "/employee/dashboard",
              icon: (
                <Icon>
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                </Icon>
              ),
            },
            { label: "Complaints", href: "/employee/complaints", icon: navigation.find((item) => item.href === "/employee/complaints")!.icon },
            { label: "Needs action", href: "/employee/complaints/pending", icon: navigation.find((item) => item.href === "/employee/complaints/pending")!.icon },
            { label: "Performance", href: "/employee/performance", icon: navigation.find((item) => item.href === "/employee/performance")!.icon },
            { label: "Alerts", href: "/employee/notifications", icon: navigation.find((item) => item.href === "/employee/notifications")!.icon },
          ].map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold transition ${
                  active
                    ? "bg-[#7045CF]/20 text-[#C4B5FD]"
                    : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center">{item.icon}</span>
                <span className="w-full truncate text-center">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Sign-out confirmation */}

      {confirmSignOut && (

        <div

          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1428]/65 p-4 backdrop-blur-sm"

          onMouseDown={(event) => {

            if (

              event.target === event.currentTarget &&

              !signingOut

            ) {

              setConfirmSignOut(false);

            }

          }}

        >

          <section

            role="alertdialog"

            aria-modal="true"

            aria-labelledby="signout-title"

            aria-describedby="signout-description"

            className="w-full max-w-[400px] rounded-2xl border border-[#EAE8F0] bg-white p-6 shadow-2xl"

          >

            <div className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-rose-50 text-rose-600">

              <Icon>

                <path d="M10 17l5-5-5-5M15 12H3" />

                <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />

              </Icon>

            </div>



            <h2

              id="signout-title"

              className="text-lg font-extrabold text-[#202B42]"

            >

              Are you sure you want to log out?

            </h2>



            <p

              id="signout-description"

              className="mt-2 text-sm leading-6 text-[#7B8495]"

            >

              You will be signed out of your UrbanSaathi account.

            </p>



            <div className="mt-7 flex justify-end gap-3">

              <button

                type="button"

                disabled={signingOut}

                onClick={() => setConfirmSignOut(false)}

                className="rounded-xl border border-[#E5E7EB] px-4 py-2.5 text-sm font-semibold text-[#526078] transition hover:bg-[#F8F7FC] disabled:opacity-50"

              >

                Cancel

              </button>



              <button

                type="button"

                disabled={signingOut}

                onClick={() => void handleSignOut()}

                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"

              >

                {signingOut ? "Signing out..." : "Yes, Sign out"}

              </button>

            </div>

          </section>

        </div>

      )}

    </>

  );

}