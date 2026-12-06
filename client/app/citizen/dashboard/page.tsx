"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  Building2,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Compass,
  Handshake,
  MapPin,
  Phone,
  Plus,
  Settings,
  Target,
  X,
  XCircle,
} from "lucide-react";
import CitizenLayout from "../../components/citizen/CitizenLayout";
import { citizenFetch } from "../../../lib/citizen-api";

/* -------------------------------------------------------------------------- */
/*  Types & constants                                                          */
/* -------------------------------------------------------------------------- */

type ComplaintAttachment = {
  id: number;
  mime_type?: string;
  mimeType?: string;
};

type Complaint = {
  id: number;
  complaint_number?: string;
  title: string;
  description: string;
  department_name?: string;
department?: string;
  priority: string;
  status: string;
  address?: string | null;
  created_at: string;
  attachments?: ComplaintAttachment[];
};

type Filter = "all" | "open" | "resolved" | "rejected";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001"
).replace(/\/+$/, "");

const STEPS = [
  "Submitted",
  "Under review",
  "Assigned",
  "In progress",
  "Resolved",
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47B9B] focus-visible:ring-offset-2";
const press = "transition active:scale-[0.97]";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function stepIndex(status: string) {
  switch (status.toUpperCase()) {
    case "UNDER_REVIEW":
      return 1;
    case "ASSIGNED":
      return 2;
    case "IN_PROGRESS":
      return 3;
    case "RESOLVED":
      return 4;
    default:
      return 0;
  }
}

function isClosed(status: string) {
  return ["RESOLVED", "REJECTED"].includes(status.toUpperCase());
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusClass(status: string) {
  switch (status.toUpperCase()) {
    case "RESOLVED":
      return "border-[#D8C58F] bg-[#F8F0D9] text-[#72551D]";
    case "REJECTED":
      return "border-[#E9C9C5] bg-[#FFF3F1] text-[#9A4038]";
    case "IN_PROGRESS":
      return "border-[#D8C5DD] bg-[#F5EEF7] text-[#704A79]";
    case "ASSIGNED":
    case "UNDER_REVIEW":
      return "border-[#EADBB7] bg-[#FBF6E9] text-[#80612A]";
    default:
      return "border-[#E5DCE3] bg-[#F7F2F6] text-[#694E63]";
  }
}

/* -------------------------------------------------------------------------- */
/*  Small shared pieces                                                        */
/* -------------------------------------------------------------------------- */

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, value, reduce]);

  return <span ref={ref}>{display}</span>;
}

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-xl bg-[#EFE6EE] ${className}`} />
  );
}

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={`w-fit shrink-0 rounded-full border px-3.5 py-1 text-xs font-bold ${statusClass(status)}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Modal (one reusable, focus-trapped dialog)                                 */
/* -------------------------------------------------------------------------- */

function ModalInner({
  title,
  icon,
  onClose,
  children,
}: {
  title: string;
  icon: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#21151F]/65 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
    >
      <motion.div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-lg rounded-3xl border border-[#E7DCE5] bg-[#FFFCF7] p-6 shadow-2xl outline-none sm:p-8"
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className={`absolute right-5 top-5 rounded-xl border border-[#E8DDE6] p-2 text-[#684D63] hover:bg-[#F7F0F5] ${press} ${focusRing}`}
          aria-label="Close dialog"
        >
          <X size={16} />
        </button>
        <div className="flex items-center gap-4 pr-10">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#F2E8F0] text-[#704C67]">
            {icon}
          </div>
          <h3 className="text-xl font-black text-[#382536]">{title}</h3>
        </div>
        <div className="mt-5">{children}</div>
        <button
          type="button"
          onClick={onClose}
          className={`mt-6 w-full rounded-xl bg-[#49243F] py-3 text-sm font-bold text-white hover:bg-[#603451] ${press} ${focusRing}`}
        >
          Back to dashboard
        </button>
      </motion.div>
    </motion.div>
  );
}

function Modal({
  open,
  ...rest
}: {
  open: boolean;
  title: string;
  icon: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  return <AnimatePresence>{open && <ModalInner {...rest} />}</AnimatePresence>;
}

function AboutContent() {
  return (
    <div className="space-y-4 text-sm leading-6 text-[#766875]">
      <p>
        UrbanSaathi connects citizens with their local municipal
        administration. Potholes, faulty street lights, water leaks and
        sanitation hazards reach the relevant team, and you can follow each
        report until it is closed.
      </p>
      <ul className="space-y-2.5 rounded-2xl border border-[#E9E0E7] bg-[#F8F3F7] p-4 text-xs">
        <li>
          <strong className="text-[#563B51]">Clear routing:</strong> reports go
          to the relevant municipal department.
        </li>
        <li>
          <strong className="text-[#563B51]">Visible progress:</strong> see
          every status change on your complaints.
        </li>
        <li>
          <strong className="text-[#563B51]">Community insight:</strong>{" "}
          repeated reports highlight recurring maintenance needs.
        </li>
      </ul>
    </div>
  );
}

function ContactContent() {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[#EADDBD] bg-[#FBF6E9] p-4 text-sm">
        <div className="font-bold text-[#5F4B27]">Emergency civic toll-free</div>
        <div className="mt-1 font-mono text-xl font-black text-[#80602A]">
          1800-200-URBAN (87226)
        </div>
        <div className="mt-1 text-xs text-[#897A5A]">
          Available 24/7 for water bursts, open manholes and electrical
          hazards.
        </div>
      </div>
      <div className="rounded-2xl border border-[#E9E0E7] bg-[#F8F3F7] p-4 text-sm">
        <div className="font-bold text-[#563B51]">Citizen support desk</div>
        <div className="mt-1 break-all font-mono text-sm font-bold text-[#704C67]">
          support@urbansaathi.gov.in
        </div>
        <div className="mt-1 text-xs text-[#897C87]">
          Average reply time: under 12 hours.
        </div>
      </div>
      <div className="rounded-2xl border border-[#E9E0E7] bg-white p-4 text-sm">
        <div className="font-bold text-[#563B51]">Central municipal office</div>
        <div className="mt-1 text-xs leading-5 text-[#766875]">
          Civic Operations Center, 4th Floor, Municipal Corporation Complex,
          Main Boulevard.
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero (the one orchestrated moment: pins drop onto the map)                 */
/* -------------------------------------------------------------------------- */

const PIN_PATH =
  "M0 -22 C-9 -22 -14 -15 -14 -8 C-14 2 0 14 0 14 C0 14 14 2 14 -8 C14 -15 9 -22 0 -22Z";

function CityMap() {
  const pins = [
    { x: 62, y: 46, fill: "#49243F", delay: 0.5 },
    { x: 166, y: 128, fill: "#C6A66A", delay: 0.8 },
    { x: 264, y: 204, fill: "#96728E", delay: 1.1 },
  ];

  return (
    <svg
      viewBox="0 0 320 240"
      className="h-full w-full"
      role="img"
      aria-label="Illustrated city map with pins marking reported issues"
    >
      <rect width="320" height="240" rx="24" fill="#F7F0F5" />
      {[
        [14, 14, 84, 52],
        [124, 14, 84, 52],
        [234, 14, 72, 52],
        [14, 94, 84, 62],
        [234, 94, 72, 62],
        [14, 184, 84, 44],
        [124, 184, 84, 44],
      ].map(([x, y, w, h]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={w}
          height={h}
          rx="8"
          fill="#EFE3EB"
        />
      ))}
      <rect x="124" y="94" width="84" height="62" rx="8" fill="#F5EBD2" />
      <rect x="234" y="184" width="72" height="44" rx="8" fill="#EFE3EB" />
      {["M0 80H320", "M0 170H320", "M110 0V240", "M220 0V240"].map((d) => (
        <path
          key={d}
          d={d}
          stroke="#FFFFFF"
          strokeWidth="14"
          strokeLinecap="round"
        />
      ))}
      {pins.map((pin) => (
        <g key={pin.x} transform={`translate(${pin.x} ${pin.y})`}>
          <motion.ellipse
            cx="0"
            cy="14"
            ry="4"
            fill={pin.fill}
            initial={{ rx: 4, opacity: 0 }}
            animate={{ rx: [4, 22], opacity: [0.35, 0] }}
            transition={{
              delay: pin.delay + 0.4,
              duration: 2.2,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
          <motion.g
            initial={{ y: -46, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              delay: pin.delay,
              type: "spring",
              stiffness: 320,
              damping: 14,
            }}
          >
            <path d={PIN_PATH} fill={pin.fill} />
            <circle cx="0" cy="-9" r="4.5" fill="#FFFCF7" />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

function Hero({
  busy,
  total,
  open,
  resolved,
  onAbout,
  onContact,
}: {
  busy: boolean;
  total: number;
  open: number;
  resolved: number;
  onAbout: () => void;
  onContact: () => void;
}) {
  const [greeting, setGreeting] = useState("Welcome back");

  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(
      hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
    );
  }, []);

  const statusLine = busy
    ? "Checking your complaints…"
    : total === 0
      ? "Spot something that needs fixing? Report it here."
      : `${open} open, ${resolved} resolved so far.`;

  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-[#49243F] p-6 text-white shadow-sm sm:p-8">
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[34px] border-white/[0.05]" />
      <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <p className="text-sm font-semibold text-[#F3DCA5]">{greeting}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            Your voice. Your city. Your impact.
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-white/70 sm:text-base">
            {statusLine}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/citizen/report"
              className={`inline-flex items-center gap-2 rounded-xl bg-[#F3DCA5] px-5 py-3 text-sm font-bold text-[#49243F] shadow-sm hover:bg-[#F8E8BE] ${press} ${focusRing}`}
            >
              <Plus size={18} /> Report an issue
            </Link>
            <Link
              href="/citizen/complaints"
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white/85 hover:bg-white/10 ${press} ${focusRing}`}
            >
              Track my complaints <ChevronRight size={16} />
            </Link>
          </div>
        </div>

        <div className="mx-auto aspect-[4/3] w-full max-w-sm lg:max-w-none">
          <CityMap />
        </div>
      </div>

      <div className="relative mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-xs font-semibold text-white/65">
        <button
          type="button"
          onClick={onAbout}
          className={`rounded hover:text-white hover:underline ${focusRing}`}
        >
          About UrbanSaathi
        </button>
        <button
          type="button"
          onClick={onContact}
          className={`rounded hover:text-white hover:underline ${focusRing}`}
        >
          Contact helpline
        </button>
        <Link
          href="/citizen/account"
          className={`inline-flex items-center gap-1.5 rounded hover:text-white hover:underline ${focusRing}`}
        >
          <Settings size={13} /> Profile and settings
        </Link>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Live complaint tracker                                                     */
/* -------------------------------------------------------------------------- */

function Stepper({ status }: { status: string }) {
  const current = stepIndex(status);
  const rejected = status.toUpperCase() === "REJECTED";

  if (rejected) {
    return (
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#E9C9C5] bg-[#FFF3F1] p-4 text-sm text-[#963D35]">
        <XCircle size={20} className="mt-0.5 shrink-0" />
        <p>
          This complaint was rejected. Open the details to see the reason, or
          submit a new report with more information.
        </p>
      </div>
    );
  }

  return (
    <ol className="relative mt-7 grid grid-cols-5" aria-label="Complaint progress">
      <div className="absolute left-[10%] right-[10%] top-[15px] h-1 rounded-full bg-[#EFE6EE]" />
      <motion.div
        className="absolute left-[10%] right-[10%] top-[15px] h-1 origin-left rounded-full bg-[#C6A66A]"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: current / (STEPS.length - 1) }}
        transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
      />
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={label}
            className="relative flex flex-col items-center text-center"
            aria-current={active ? "step" : undefined}
          >
            <span className="relative grid h-8 w-8 place-items-center">
              {active && current < STEPS.length - 1 && (
                <motion.span
                  className="absolute inset-0 rounded-full bg-[#49243F]"
                  animate={{ scale: [1, 1.7], opacity: [0.35, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                />
              )}
              <span
                className={`relative grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold ${
                  done || (active && current === STEPS.length - 1)
                    ? "border-[#C6A66A] bg-[#C6A66A] text-white"
                    : active
                      ? "border-[#49243F] bg-[#49243F] text-white"
                      : "border-[#E5DCE3] bg-white text-[#B3A5B0]"
                }`}
              >
                {done || (active && current === STEPS.length - 1) ? (
                  <CheckCircle2 size={16} />
                ) : (
                  index + 1
                )}
              </span>
            </span>
            <span
              className={`mt-2 text-[11px] leading-4 sm:text-xs ${
                active ? "font-bold text-[#382536]" : "text-[#92838F]"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function LiveTracker({
  busy,
  complaints,
  onOpen,
}: {
  busy: boolean;
  complaints: Complaint[];
  onOpen: () => void;
}) {
  const active = useMemo(
    () => complaints.filter((c) => !isClosed(c.status)).slice(0, 3),
    [complaints]
  );
  const [picked, setPicked] = useState(0);

  if (busy && complaints.length === 0) {
    return (
      <section className="rounded-3xl border border-[#E9E0E7] bg-white p-6 shadow-sm">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-6 w-2/3" />
        <Skeleton className="mt-8 h-10 w-full" />
      </section>
    );
  }
  if (complaints.length === 0) return null;

  const complaint = active[Math.min(picked, active.length - 1)] ?? null;

  if (!complaint) {
    return (
      <section className="flex items-center gap-4 rounded-3xl border border-[#E5D6C3] bg-[#F8F1E5] p-6">
        <CheckCircle2 size={28} className="shrink-0 text-[#80602A]" />
        <div>
          <h2 className="font-black text-[#382536]">You are all caught up</h2>
          <p className="mt-0.5 text-sm text-[#766875]">
            None of your complaints are waiting on action. Spotted something
            new? Report it any time.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="tracker-heading"
      className="rounded-3xl border border-[#D8C1D3] bg-white p-5 shadow-md sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="tracker-heading" className="text-sm font-bold text-[#704C67]">
            Live tracker
          </h2>
          <p className="mt-1 text-xs text-[#92838F]">
            {complaint.complaint_number || `Complaint #${complaint.id}`} ·
            Submitted {formatDate(complaint.created_at)}
          </p>
        </div>
        <StatusPill status={complaint.status} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={complaint.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
        >
          <h3 className="mt-3 break-words text-xl font-black text-[#382536] sm:text-2xl">
            {complaint.title}
          </h3>
          <Stepper status={complaint.status} />
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EAF0] pt-4">
        <div className="flex gap-2">
          {active.length > 1 &&
            active.map((c, index) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setPicked(index)}
                aria-label={`Show ${c.title}`}
                aria-pressed={index === picked}
                className={`h-2.5 rounded-full transition-all ${focusRing} ${
                  index === picked ? "w-8 bg-[#49243F]" : "w-2.5 bg-[#DCCAD8]"
                }`}
              />
            ))}
        </div>
        <button
          type="button"
          onClick={onOpen}
          className={`inline-flex items-center gap-1.5 rounded-xl bg-[#49243F] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#603451] ${press} ${focusRing}`}
        >
          View details <ChevronRight size={14} />
        </button>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stats (clickable filters) + resolution ring                                */
/* -------------------------------------------------------------------------- */

function ResolutionRing({ rate }: { rate: number }) {
  const radius = 26;
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-16 w-16">
        <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#EFE6EE"
            strokeWidth="7"
          />
          <motion.circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#C6A66A"
            strokeWidth="7"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: rate / 100 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-sm font-black text-[#382536]">
          {rate}%
        </span>
      </div>
      <p className="text-xs leading-4 text-[#766875]">
        of your complaints
        <br />
        are resolved
      </p>
    </div>
  );
}

function StatsRow({
  counts,
  filter,
  onFilter,
}: {
  counts: Record<Filter, number>;
  filter: Filter;
  onFilter: (next: Filter) => void;
}) {
  const stats: {
    key: Filter;
    label: string;
    note: string;
    icon: ReactNode;
    tint: string;
  }[] = [
    {
      key: "all",
      label: "Total complaints",
      note: "All your submissions",
      icon: <ClipboardList size={20} />,
      tint: "border-[#E8D9E5] bg-[#F7F0F5] text-[#704C67]",
    },
    {
      key: "open",
      label: "Open",
      note: "Awaiting resolution",
      icon: <Clock3 size={20} />,
      tint: "border-[#EADDBD] bg-[#FBF6E9] text-[#896B32]",
    },
    {
      key: "resolved",
      label: "Resolved",
      note: "Completed and verified",
      icon: <CheckCircle2 size={20} />,
      tint: "border-[#E5D6C3] bg-[#F8F1E5] text-[#80602A]",
    },
    {
      key: "rejected",
      label: "Rejected",
      note: "Could not be actioned",
      icon: <XCircle size={20} />,
      tint: "border-[#E9C9C5] bg-[#FFF3F1] text-[#9A4038]",
    },
  ];

  return (
    <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => {
        const selected = filter === stat.key;
        return (
          <button
            key={stat.key}
            type="button"
            aria-pressed={selected}
            onClick={() => onFilter(stat.key)}
            className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 active:scale-[0.98] sm:p-5 ${focusRing} ${
              selected
                ? "border-[#49243F] bg-white shadow-md"
                : "border-[#E9E0E7] bg-white shadow-sm hover:border-[#D8C1D3]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#806F7D]">
                {stat.label}
              </span>
              <span
                className={`grid h-9 w-9 place-items-center rounded-xl border ${stat.tint}`}
              >
                {stat.icon}
              </span>
            </div>
            <p className="mt-3 text-3xl font-black tracking-tight text-[#382536]">
              <CountUp value={counts[stat.key]} />
            </p>
            <p className="mt-0.5 text-xs text-[#92838F]">{stat.note}</p>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Complaint card, lightbox and skeleton                                      */
/* -------------------------------------------------------------------------- */

function Lightbox({
  images,
  index,
  onChange,
  onClose,
}: {
  images: { id: number; url: string }[];
  index: number;
  onChange: (next: number) => void;
  onClose: () => void;
}) {
  const go = useCallback(
    (delta: number) => onChange((index + delta + images.length) % images.length),
    [index, images.length, onChange]
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#21151F]/90 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Attached photo preview"
    >
      <button
        type="button"
        onClick={onClose}
        className={`absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25 ${focusRing}`}
      >
        <X size={14} /> Close
      </button>
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(event) => {
              event.stopPropagation();
              go(-1);
            }}
            className={`absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 ${focusRing}`}
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(event) => {
              event.stopPropagation();
              go(1);
            }}
            className={`absolute right-3 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 ${focusRing}`}
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}
      <AnimatePresence mode="wait">
        <motion.img
          key={images[index].id}
          src={images[index].url}
          alt={`Complaint photo ${index + 1} of ${images.length}`}
          className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.15 }}
          drag={images.length > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.4}
          onDragEnd={(_, info) => {
            if (info.offset.x < -80) go(1);
            else if (info.offset.x > 80) go(-1);
          }}
          onClick={(event) => event.stopPropagation()}
        />
      </AnimatePresence>
      {images.length > 1 && (
        <p className="absolute bottom-5 text-xs font-semibold text-white/70">
          {index + 1} / {images.length}
        </p>
      )}
    </motion.div>
  );
}

function MiniTimeline({ status }: { status: string }) {
  if (status.toUpperCase() === "REJECTED") {
    return <div className="h-1.5 rounded-full bg-[#E9C9C5]" aria-hidden />;
  }
  const current = stepIndex(status);
  return (
    <div className="flex gap-1" aria-hidden>
      {STEPS.map((step, index) => (
        <div
          key={step}
          className={`h-1.5 flex-1 rounded-full ${
            index <= current ? "bg-[#C6A66A]" : "bg-[#EFE6EE]"
          }`}
        />
      ))}
    </div>
  );
}

function ComplaintSkeleton() {
  return (
    <div className="rounded-3xl border border-[#E9E0E7] bg-white p-6">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-3 h-5 w-2/3" />
      <Skeleton className="mt-4 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-5/6" />
      <Skeleton className="mt-5 h-1.5 w-full" />
      <Skeleton className="mt-6 h-9 w-32" />
    </div>
  );
}

function ComplaintCard({
  complaint,
  onViewDetails,
}: {
  complaint: Complaint;
  onViewDetails: (complaint: Complaint) => void;
}) {
  const [imageUrls, setImageUrls] = useState<{ id: number; url: string }[]>([]);
  const [imagesLoading, setImagesLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const attachmentCount = complaint.attachments?.length ?? 0;

  useEffect(() => {
    let cancelled = false;
    const objectUrls: string[] = [];

    async function loadImages() {
      setImageError(false);
      setImageUrls([]);
      const attachments = complaint.attachments || [];
      if (attachments.length === 0) return;
      setImagesLoading(true);

      try {
        const results = await Promise.all(
          attachments.map(async (attachment) => {
            const response = await fetch(
              `${API_BASE}/api/complaints/${complaint.id}/attachments/${attachment.id}`,
              { credentials: "include", cache: "no-store" }
            );
            if (!response.ok) throw new Error("Unable to load complaint images.");
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            objectUrls.push(url);
            return { id: attachment.id, url };
          })
        );
        if (cancelled) {
          objectUrls.forEach((url) => URL.revokeObjectURL(url));
          return;
        }
        setImageUrls(results);
      } catch {
        if (!cancelled) setImageError(true);
        objectUrls.forEach((url) => URL.revokeObjectURL(url));
      } finally {
        if (!cancelled) setImagesLoading(false);
      }
    }

    void loadImages();
    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [complaint.id, complaint.attachments]);

  return (
    <>
      <motion.article
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        className="flex flex-col justify-between rounded-3xl border border-[#E9E0E7] bg-white p-5 shadow-sm transition-shadow hover:border-[#D8C1D3] hover:shadow-md sm:p-6"
      >
        <div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-[#958592]">
                {complaint.complaint_number || `Complaint #${complaint.id}`}
              </span>
              <h3 className="mt-1 break-words text-lg font-bold text-[#382536]">
                {complaint.title}
              </h3>
            </div>
            <StatusPill status={complaint.status} />
          </div>

          <div className="mt-4">
            <MiniTimeline status={complaint.status} />
          </div>

          <p className="mt-4 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#766875]">
            {complaint.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DDE6] bg-[#F8F3F7] px-3 py-1.5 text-xs font-semibold text-[#704C67]">
              <Target size={13} />
              {complaint.department_name || complaint.department || "Department unavailable"}
            </span>
            <span className="inline-flex items-center rounded-xl border border-[#EAE1D1] bg-[#FAF6ED] px-3 py-1.5 text-xs font-semibold text-[#806A43]">
              {complaint.priority} priority
            </span>
          </div>

          {complaint.address && (
            <p className="mt-3 flex items-start gap-1.5 text-xs text-[#897A86]">
              <MapPin size={14} className="mt-px shrink-0" />
              <span className="break-words">{complaint.address}</span>
            </p>
          )}

          {attachmentCount > 0 && (
            <div className="mt-4 border-t border-[#F0EAF0] pt-3.5">
              <span className="text-xs font-bold text-[#5D4659]">
                Attached photos ({attachmentCount})
              </span>
              {imageError && (
                <p className="mt-1 text-xs text-amber-700">
                  Could not load images. Check your connection and refresh.
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-2.5">
                {imagesLoading &&
                  Array.from({ length: Math.min(attachmentCount, 4) }).map(
                    (_, index) => <Skeleton key={index} className="h-20 w-24" />
                  )}
                {imageUrls.map((image, index) => (
                  <motion.button
                    key={image.id}
                    type="button"
                    onClick={() => setPreviewIndex(index)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`group/img overflow-hidden rounded-xl border border-[#E6DCE5] bg-[#F8F4F7] shadow-sm hover:border-[#9D7896] ${focusRing}`}
                    aria-label={`View attached photo ${index + 1}`}
                  >
                    <img
                      src={image.url}
                      alt={`Photo ${index + 1} attached to complaint ${complaint.id}`}
                      className="h-20 w-24 object-cover transition-transform duration-200 group-hover/img:scale-105"
                    />
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EAF0] pt-4">
          <span className="text-xs text-[#988B96]">
            Submitted {formatDate(complaint.created_at)}
          </span>
          <button
            type="button"
            onClick={() => onViewDetails(complaint)}
            className={`inline-flex items-center gap-1.5 rounded-xl bg-[#49243F] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#603451] ${press} ${focusRing}`}
          >
            View details <ChevronRight size={14} />
          </button>
        </div>
      </motion.article>

      <AnimatePresence>
        {previewIndex !== null && imageUrls.length > 0 && (
          <Lightbox
            images={imageUrls}
            index={Math.min(previewIndex, imageUrls.length - 1)}
            onChange={setPreviewIndex}
            onClose={() => setPreviewIndex(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function EmptyState() {
  const steps = [
    {
      icon: <MapPin size={22} />,
      title: "Pinpoint it",
      text: "Mark where the issue is.",
    },
    {
      icon: <Camera size={22} />,
      title: "Add a photo",
      text: "Show the team what you see.",
    },
    {
      icon: <Compass size={22} />,
      title: "Follow progress",
      text: "Watch it move to resolved.",
    },
  ];
  return (
    <div className="mt-4 rounded-3xl border border-dashed border-[#DCCAD8] bg-white p-8 text-center sm:p-12">
      <h3 className="text-lg font-black text-[#382536]">
        Report your first civic issue
      </h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-[#887A86]">
        Your reports and their progress will show up here.
      </p>
      <div className="mx-auto mt-6 grid max-w-xl gap-3 sm:grid-cols-3">
        {steps.map((step) => (
          <div
            key={step.title}
            className="rounded-2xl border border-[#E9E0E7] bg-[#F8F3F7] p-4"
          >
            <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-white text-[#704C67]">
              {step.icon}
            </div>
            <p className="mt-2 text-sm font-bold text-[#563B51]">{step.title}</p>
            <p className="mt-0.5 text-xs text-[#887A86]">{step.text}</p>
          </div>
        ))}
      </div>
      <Link
        href="/citizen/report"
        className={`mt-6 inline-flex items-center gap-2 rounded-xl bg-[#49243F] px-5 py-3 text-sm font-bold text-white hover:bg-[#603451] ${press} ${focusRing}`}
      >
        Submit your first report
        <motion.span
          animate={{ x: [0, 5, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          className="inline-flex"
        >
          <ChevronRight size={16} />
        </motion.span>
      </Link>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  City in motion: a looping miniature city with a day/night cycle and a      */
/*  small story (pothole reported -> reviewed -> crew assigned -> fixed)       */
/* -------------------------------------------------------------------------- */

const BUILDINGS: [number, number, number][] = [
  [20, 50, 90],
  [80, 40, 130],
  [130, 60, 100],
  [200, 44, 150],
  [254, 56, 110],
  [320, 46, 140],
  [376, 60, 95],
  [446, 48, 160],
  [504, 58, 115],
  [572, 44, 135],
  [626, 56, 100],
  [692, 50, 145],
  [752, 40, 105],
];

const WINDOWS = BUILDINGS.flatMap(([x, w, h]) => {
  const cols = Math.floor((w - 10) / 14);
  const rows = Math.floor((h - 14) / 20);
  const out: { x: number; y: number }[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if ((c * 7 + r * 3 + x) % 5 === 0) continue;
      out.push({ x: x + 7 + c * 14, y: 200 - h + 10 + r * 20 });
    }
  }
  return out;
});

const NIGHT_TIMES = [0, 0.4, 0.55, 0.9, 1];
const nightLoop = {
  duration: 24,
  repeat: Infinity,
  ease: "linear" as const,
  times: NIGHT_TIMES,
};

const PIN_COLORS = ["#49243F", "#704C67", "#96728E", "#B58FAD", "#C6A66A"];

const PHASES = [
  {
    label: "Submitted",
    text: "A citizen reports a pothole on the road.",
    icon: <MapPin size={16} />,
  },
  {
    label: "Under review",
    text: "The municipal desk checks the report.",
    icon: <ClipboardList size={16} />,
  },
  {
    label: "Assigned",
    text: "A repair crew is sent to the spot.",
    icon: <Handshake size={16} />,
  },
  {
    label: "In progress",
    text: "The crew gets to work on the road.",
    icon: <Settings size={16} />,
  },
  {
    label: "Resolved",
    text: "The road is fixed and the report is closed.",
    icon: <CheckCircle2 size={16} />,
  },
];

function Car() {
  return (
    <g transform="translate(0 228)">
      <motion.g
        initial={{ x: -90 }}
        animate={{ x: 900 }}
        transition={{ duration: 11, repeat: Infinity, ease: "linear" }}
      >
        <motion.g
          animate={{ y: [0, -0.8, 0] }}
          transition={{ duration: 0.45, repeat: Infinity }}
        >
          <rect x="0" y="-12" width="44" height="10" rx="4" fill="#49243F" />
          <rect x="9" y="-19" width="26" height="9" rx="3" fill="#704C67" />
          <rect x="12" y="-17" width="8" height="5" rx="1" fill="#F7F0F5" />
          <rect x="23" y="-17" width="8" height="5" rx="1" fill="#F7F0F5" />
          <circle cx="11" cy="-1" r="4.5" fill="#382536" />
          <circle cx="33" cy="-1" r="4.5" fill="#382536" />
        </motion.g>
      </motion.g>
    </g>
  );
}

function AutoRickshaw() {
  return (
    <g transform="translate(0 232)">
      <motion.g
        initial={{ x: -60 }}
        animate={{ x: 880 }}
        transition={{ duration: 15, delay: 4, repeat: Infinity, ease: "linear" }}
      >
        <motion.g
          animate={{ y: [0, -1, 0] }}
          transition={{ duration: 0.35, repeat: Infinity }}
        >
          <rect x="0" y="-16" width="28" height="11" rx="5" fill="#F3DCA5" />
          <rect x="2" y="-20" width="22" height="4" rx="2" fill="#382536" />
          <circle cx="6" cy="-3" r="4" fill="#382536" />
          <circle cx="22" cy="-3" r="4" fill="#382536" />
        </motion.g>
      </motion.g>
    </g>
  );
}

function Bus() {
  return (
    <g transform="translate(0 236)">
      <motion.g
        initial={{ x: -120 }}
        animate={{ x: 920 }}
        transition={{ duration: 19, delay: 2, repeat: Infinity, ease: "linear" }}
      >
        <rect x="0" y="-26" width="96" height="22" rx="5" fill="#C6A66A" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={7 + i * 17}
            y="-22"
            width="12"
            height="8"
            rx="1.5"
            fill="#F7F0F5"
          />
        ))}
        <rect x="0" y="-10" width="96" height="3" fill="#49243F" />
        <circle cx="20" cy="-3" r="5" fill="#382536" />
        <circle cx="74" cy="-3" r="5" fill="#382536" />
      </motion.g>
    </g>
  );
}

function Pedestrian({
  from,
  to,
  duration,
  color,
}: {
  from: number;
  to: number;
  duration: number;
  color: string;
}) {
  return (
    <g transform="translate(0 209)">
      <motion.g
        initial={{ x: from }}
        animate={{ x: to }}
        transition={{ duration, repeat: Infinity, ease: "linear" }}
      >
        <motion.g
          animate={{ y: [0, -1.2, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          <circle cx="0" cy="-13" r="3" fill="#382536" />
          <rect x="-2.5" y="-10" width="5" height="10" rx="2" fill={color} />
        </motion.g>
      </motion.g>
    </g>
  );
}

function CityScene() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "-80px" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduce) setTick(4);
  }, [reduce]);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 3200);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const phase = tick % 5;
  const cycle = Math.floor(tick / 5);
  const crewPresent = phase === 2 || phase === 3;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="city-heading"
      className="rounded-[2rem] border border-[#E9E0E7] bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="city-heading"
            className="text-2xl font-black tracking-tight text-[#382536] sm:text-3xl"
          >
            City in motion
          </h2>
          <p className="mt-1 max-w-xl text-sm leading-6 text-[#766875]">
            Every report you file starts a journey like this one: reported,
            reviewed, assigned and fixed.
          </p>
        </div>
        <Link
          href="/citizen/report"
          className={`inline-flex items-center gap-1.5 rounded-xl border border-[#E3D6E1] bg-white px-4 py-2.5 text-sm font-bold text-[#62475D] hover:bg-[#F8F3F7] ${press} ${focusRing}`}
        >
          <Plus size={16} /> Report an issue
        </Link>
      </div>

      <div className="mt-5 h-48 overflow-hidden rounded-2xl border border-[#E9E0E7] sm:aspect-[800/280] sm:h-auto">
        <svg
          viewBox="0 0 800 280"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="Animated miniature city where a reported pothole is reviewed, a crew is assigned and the road is fixed, while day turns to night"
        >
          {/* Sky and night tint */}
          <rect width="800" height="280" fill="#F7F0F5" />
          <motion.rect
            width="800"
            height="280"
            fill="#49243F"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 0.6, 0.6, 0] }}
            transition={nightLoop}
          />

          {/* Sun and moon */}
          <motion.circle
            r="18"
            fill="#F3DCA5"
            initial={{ cx: 60, cy: 190, opacity: 0 }}
            animate={{
              cx: [60, 100, 400, 700, 740, 740],
              cy: [190, 160, 45, 160, 190, 190],
              opacity: [0, 1, 1, 1, 0, 0],
            }}
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: "linear",
              times: [0, 0.05, 0.25, 0.45, 0.5, 1],
            }}
          />
          <motion.circle
            r="14"
            fill="#FFFCF7"
            initial={{ cx: 60, cy: 190, opacity: 0 }}
            animate={{
              cx: [60, 60, 100, 400, 700, 740],
              cy: [190, 190, 160, 45, 160, 190],
              opacity: [0, 0, 1, 1, 1, 0],
            }}
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: "linear",
              times: [0, 0.5, 0.55, 0.75, 0.95, 1],
            }}
          />

          {/* Clouds */}
          <motion.g
            initial={{ x: -120 }}
            animate={{ x: 920 }}
            transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          >
            <ellipse cx="0" cy="60" rx="30" ry="9" fill="#FFFFFF" opacity="0.85" />
            <ellipse cx="18" cy="52" rx="20" ry="9" fill="#FFFFFF" opacity="0.85" />
            <ellipse cx="-16" cy="54" rx="16" ry="8" fill="#FFFFFF" opacity="0.85" />
          </motion.g>
          <motion.g
            initial={{ x: 420 }}
            animate={{ x: [420, 920, -120, 420] }}
            transition={{
              duration: 60,
              repeat: Infinity,
              ease: "linear",
              times: [0, 0.481, 0.482, 1],
            }}
          >
            <ellipse cx="0" cy="92" rx="26" ry="8" fill="#FFFFFF" opacity="0.8" />
            <ellipse cx="14" cy="85" rx="17" ry="8" fill="#FFFFFF" opacity="0.8" />
          </motion.g>

          {/* Skyline */}
          {BUILDINGS.map(([x, w, h], index) => (
            <rect
              key={x}
              x={x}
              y={200 - h}
              width={w}
              height={h}
              rx="3"
              fill={index % 2 === 0 ? "#E6D8E3" : "#DCC9D8"}
            />
          ))}

          {/* Ground: sidewalk, road, lane line */}
          <rect y="200" width="800" height="12" fill="#EFE3EB" />
          <rect y="212" width="800" height="50" fill="#6E5A6B" />
          <line
            x1="0"
            y1="237"
            x2="800"
            y2="237"
            stroke="#F3DCA5"
            strokeWidth="2"
            strokeDasharray="14 12"
            opacity="0.8"
          />
          <rect y="262" width="800" height="18" fill="#EFE3EB" />

          {/* Pothole and its repair patch */}
          <motion.ellipse
            cx="430"
            cy="250"
            rx="20"
            fill="#2E1829"
            initial={{ ry: 5.5 }}
            animate={{ ry: phase === 4 ? 0 : 5.5 }}
            transition={{ duration: 0.6 }}
          />
          <motion.ellipse
            cx="430"
            cy="250"
            rx="20"
            ry="5.5"
            fill="#7F6B7C"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === 4 ? 1 : 0 }}
            transition={{ duration: 0.6 }}
          />

          {/* Street lamp poles */}
          {[100, 300, 560, 730].map((x) => (
            <g key={x}>
              <line x1={x} y1="200" x2={x} y2="158" stroke="#5D4659" strokeWidth="3" />
              <line x1={x} y1="158" x2={x + 12} y2="158" stroke="#5D4659" strokeWidth="3" />
              <circle cx={x + 12} cy="160" r="3.5" fill="#5D4659" />
            </g>
          ))}

          {/* Pedestrians */}
          <Pedestrian from={-20} to={820} duration={38} color="#96728E" />
          <Pedestrian from={840} to={-30} duration={46} color="#C6A66A" />

          {/* Traffic */}
          <Car />
          <AutoRickshaw />
          <Bus />

          {/* Repair crew: truck, cones, worker */}
          <g transform="translate(330 0)">
            <motion.g
              key={`truck-${cycle}`}
              initial={{ x: 560 }}
              animate={{ x: phase < 2 ? 560 : phase < 4 ? 0 : -460 }}
              transition={{
                duration: phase === 4 ? 2.6 : 2.4,
                ease: phase === 4 ? "easeIn" : "easeOut",
              }}
            >
              <rect x="0" y="232" width="24" height="22" rx="4" fill="#C6A66A" />
              <rect x="3" y="235" width="12" height="8" rx="1.5" fill="#F7F0F5" />
              <rect x="26" y="226" width="46" height="28" rx="3" fill="#F3DCA5" />
              <rect x="26" y="238" width="46" height="4" fill="#49243F" opacity="0.8" />
              <circle cx="12" cy="255" r="5.5" fill="#382536" />
              <circle cx="56" cy="255" r="5.5" fill="#382536" />
              <motion.circle
                cx="12"
                cy="230"
                r="2.5"
                fill="#FFFCF7"
                animate={{ opacity: [1, 0.15, 1] }}
                transition={{ duration: 0.7, repeat: Infinity }}
              />
            </motion.g>
          </g>

          <motion.g
            animate={{ opacity: crewPresent ? 1 : 0, scale: crewPresent ? 1 : 0.6 }}
            transition={{ duration: 0.3 }}
            className="[transform-box:fill-box] origin-bottom"
          >
            {[408, 456].map((x) => (
              <g key={x} transform={`translate(${x} 260)`}>
                <path d="M-6 0 L0 -14 L6 0Z" fill="#C6A66A" />
                <rect x="-3.5" y="-7" width="7" height="2.5" fill="#FFFFFF" />
              </g>
            ))}
          </motion.g>

          <g transform="translate(444 254)">
            <motion.g
              className="[transform-box:fill-box] origin-bottom"
              animate={{
                opacity: crewPresent ? 1 : 0,
                rotate: phase === 3 ? [-10, 10] : 0,
              }}
              transition={
                phase === 3
                  ? {
                      opacity: { duration: 0.3 },
                      rotate: { duration: 0.6, repeat: Infinity, repeatType: "reverse" },
                    }
                  : { duration: 0.3 }
              }
            >
              <circle cx="0" cy="-17" r="3.2" fill="#382536" />
              <rect x="-3" y="-14" width="6" height="12" rx="2" fill="#C6A66A" />
              <rect x="-3" y="-3" width="2.5" height="4" fill="#382536" />
              <rect x="0.5" y="-3" width="2.5" height="4" fill="#382536" />
              <line x1="3" y1="-9" x2="13" y2="-1" stroke="#5D4659" strokeWidth="2" />
            </motion.g>
          </g>

          {/* Night dimming over the scene, then lights above it */}
          <motion.rect
            width="800"
            height="280"
            fill="#2A1426"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 0.22, 0.22, 0] }}
            transition={nightLoop}
          />
          <motion.g
            initial={{ opacity: 0.15 }}
            animate={{ opacity: [0.15, 0.15, 1, 1, 0.15] }}
            transition={nightLoop}
          >
            {WINDOWS.map((win) => (
              <rect
                key={`${win.x}-${win.y}`}
                x={win.x}
                y={win.y}
                width="7"
                height="9"
                rx="1"
                fill="#F3DCA5"
              />
            ))}
          </motion.g>
          {[100, 300, 560, 730].map((x) => (
            <motion.circle
              key={x}
              cx={x + 12}
              cy="166"
              r="18"
              fill="#F3DCA5"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0, 0.55, 0.55, 0] }}
              transition={nightLoop}
            />
          ))}

          {/* Trees */}
          {[160, 350, 530, 660].map((x, index) => (
            <g key={x}>
              <rect x={x - 2} y="186" width="4" height="14" fill="#8A6A5A" />
              <motion.g
                className="[transform-box:fill-box] origin-bottom"
                animate={{ rotate: [-2, 2] }}
                transition={{
                  duration: 2.6 + index * 0.4,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                }}
              >
                <circle cx={x} cy="178" r="12" fill="#AEB88F" />
                <circle cx={x + 6} cy="173" r="8" fill="#9DA97E" />
              </motion.g>
            </g>
          ))}

          {/* Report pin above the pothole */}
          <g transform="translate(430 232)">
            <motion.ellipse
              cx="0"
              cy="14"
              ry="4"
              fill={PIN_COLORS[phase]}
              initial={{ rx: 4, opacity: 0 }}
              animate={{ rx: [4, 24], opacity: phase === 4 ? 0 : [0.35, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            />
            <motion.g
              key={`pin-${cycle}`}
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 14 }}
            >
              <motion.path
                d={PIN_PATH}
                initial={{ fill: PIN_COLORS[0] }}
                animate={{ fill: PIN_COLORS[phase] }}
                transition={{ duration: 0.4 }}
              />
              <circle cx="0" cy="-9" r="5" fill="#FFFCF7" />
              <motion.path
                d="M-3 -9 L-0.5 -6.5 L3.5 -12"
                fill="none"
                stroke="#80612A"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                animate={{ opacity: phase === 4 ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              />
            </motion.g>
          </g>
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F8F3F7] px-4 py-3">
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2.5 text-sm text-[#563B51]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-[#704C67]">
              {PHASES[phase].icon}
            </span>
            <span>
              <strong>{PHASES[phase].label}:</strong> {PHASES[phase].text}
            </span>
          </motion.p>
        </AnimatePresence>
        <div className="flex gap-1.5" aria-hidden>
          {PHASES.map((step, index) => (
            <span
              key={step.label}
              className={`h-2 rounded-full transition-all ${
                index === phase ? "w-6 bg-[#49243F]" : "w-2 bg-[#DCCAD8]"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function DashboardPage() {
  const router = useRouter();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const data = await citizenFetch<{ complaints: Complaint[] }>(
        "/api/complaints/my"
      );
      const list = [...(data.complaints || [])].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setComplaints(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load complaints. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo<Record<Filter, number>>(() => {
    const upper = (c: Complaint) => c.status.toUpperCase();
    return {
      all: complaints.length,
      open: complaints.filter((c) => !isClosed(c.status)).length,
      resolved: complaints.filter((c) => upper(c) === "RESOLVED").length,
      rejected: complaints.filter((c) => upper(c) === "REJECTED").length,
    };
  }, [complaints]);

  const resolutionRate =
    counts.all === 0 ? 0 : Math.round((counts.resolved / counts.all) * 100);

  const visible = useMemo(() => {
    const list = complaints.filter((c) => {
      const status = c.status.toUpperCase();
      if (filter === "open") return !isClosed(status);
      if (filter === "resolved") return status === "RESOLVED";
      if (filter === "rejected") return status === "REJECTED";
      return true;
    });
    return list.slice(0, 4);
  }, [complaints, filter]);

  const goToComplaints = useCallback(
    () => router.push("/citizen/complaints"),
    [router]
  );

  const closeAbout = useCallback(() => setIsAboutOpen(false), []);
  const closeContact = useCallback(() => setIsContactOpen(false), []);

  return (
    <CitizenLayout>
      <MotionConfig reducedMotion="user">
        <main className="space-y-8 pb-24 sm:pb-0">
          <Hero
            busy={busy}
            total={counts.all}
            open={counts.open}
            resolved={counts.resolved}
            onAbout={() => setIsAboutOpen(true)}
            onContact={() => setIsContactOpen(true)}
          />

          {error && (
            <div
              role="alert"
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E9C9C5] bg-[#FFF3F1] p-4 text-sm text-[#963D35] sm:flex-row sm:items-center"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={() => void load()}
                disabled={busy}
                className={`shrink-0 rounded font-bold underline hover:text-[#762C27] disabled:opacity-50 ${focusRing}`}
              >
                Try again
              </button>
            </div>
          )}

          <LiveTracker busy={busy} complaints={complaints} onOpen={goToComplaints} />

          <section aria-labelledby="overview-heading">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2
                  id="overview-heading"
                  className="text-xl font-black tracking-tight text-[#382536]"
                >
                  Complaint overview
                </h2>
                <p className="mt-1 text-xs text-[#887A86] sm:text-sm">
                  Select a card to filter your recent complaints below.
                </p>
              </div>
              {counts.all > 0 && <ResolutionRing rate={resolutionRate} />}
            </div>
            <StatsRow counts={counts} filter={filter} onFilter={setFilter} />
          </section>

          <section aria-labelledby="recent-heading">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2
                  id="recent-heading"
                  className="text-xl font-black tracking-tight text-[#382536]"
                >
                  Recent complaints
                </h2>
                <p className="mt-1 text-xs text-[#887A86] sm:text-sm">
                  {filter === "all"
                    ? "Your latest submitted reports."
                    : `Showing ${filter} complaints.`}
                </p>
              </div>
              <Link
                href="/citizen/complaints"
                className={`inline-flex shrink-0 items-center gap-1 rounded text-xs font-bold text-[#704C67] hover:text-[#49243F] hover:underline sm:text-sm ${focusRing}`}
              >
                View all ({counts.all}) <ChevronRight size={14} />
              </Link>
            </div>

            {busy && complaints.length === 0 ? (
              <div
                className="mt-4 grid gap-4 lg:grid-cols-2"
                role="status"
                aria-label="Loading your complaints"
              >
                <ComplaintSkeleton />
                <ComplaintSkeleton />
              </div>
            ) : !busy && complaints.length === 0 && !error ? (
              <EmptyState />
            ) : visible.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-[#E9E0E7] bg-white p-6 text-center text-sm text-[#887A86]">
                No {filter} complaints.{" "}
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`rounded font-bold text-[#704C67] underline ${focusRing}`}
                >
                  Show all
                </button>
              </p>
            ) : (
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {visible.map((complaint) => (
                    <ComplaintCard
                      key={complaint.id}
                      complaint={complaint}
                      onViewDetails={goToComplaints}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </section>

          <CityScene />

          <div className="rounded-2xl border border-[#E9E0E7] bg-[#F8F3F7] px-5 py-4">
            <p className="text-xs leading-5 text-[#766875] sm:text-sm">
              <span className="font-bold text-[#563B51]">
                Together for a cleaner, safer city.
              </span>{" "}
              UrbanSaathi routes citizen reports to the relevant municipal teams
              and keeps complaint progress visible.
            </p>
          </div>
        </main>

        {/* Floating report button for small screens */}
        <motion.div
          className="fixed bottom-5 right-5 z-40 sm:hidden"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2, type: "spring", stiffness: 260, damping: 20 }}
        >
          <Link
            href="/citizen/report"
            className={`inline-flex items-center gap-2 rounded-full bg-[#49243F] px-5 py-3.5 text-sm font-bold text-white shadow-lg ${press} ${focusRing}`}
          >
            <Plus size={18} /> Report
          </Link>
        </motion.div>

        <Modal
          open={isAboutOpen}
          onClose={closeAbout}
          title="About UrbanSaathi"
          icon={<Building2 size={26} />}
        >
          <AboutContent />
        </Modal>
        <Modal
          open={isContactOpen}
          onClose={closeContact}
          title="Civic Operations Desk"
          icon={<Phone size={26} />}
        >
          <ContactContent />
        </Modal>
      </MotionConfig>
    </CitizenLayout>
  );
}