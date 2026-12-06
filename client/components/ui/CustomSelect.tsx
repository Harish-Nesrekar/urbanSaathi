"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Search } from "lucide-react";

export interface CustomSelectOption {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  value: string | number;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  searchable?: boolean;
  className?: string;
  variant?: "light" | "dark";
  required?: boolean;
  id?: string;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: "top" | "bottom";
}

export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option",
  label,
  disabled = false,
  searchable = false,
  className = "",
  variant = "light",
  required = false,
  id,
}: CustomSelectProps) {
  const generatedId = useId();
  const selectId = id || generatedId;

  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuPosition, setMenuPosition] =
    useState<MenuPosition | null>(null);

  const selected = options.find(
    (option) => option.value === String(value)
  );

  const filteredOptions = options.filter((option) => {
    const searchText =
      `${option.label} ${option.description || ""}`.toLowerCase();

    return searchText.includes(query.toLowerCase());
  });

  const isDark = variant === "dark";

  function closeMenu() {
    setOpen(false);
    setQuery("");
    setMenuPosition(null);
  }

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;

      if (
        rootRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }

      closeMenu();
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!open || disabled) return;

    const updatePosition = () => {
      const trigger = rootRef.current?.querySelector("button");

      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const viewportPadding = 8;
      const gap = 6;

      const availableBelow =
        window.innerHeight - rect.bottom - gap - viewportPadding;

      const availableAbove =
        rect.top - gap - viewportPadding;

      const placement: "top" | "bottom" =
        availableBelow >= 220 || availableBelow >= availableAbove
          ? "bottom"
          : "top";

      const availableSpace =
        placement === "bottom"
          ? availableBelow
          : availableAbove;

      const maxHeight = Math.max(
        120,
        Math.min(320, availableSpace)
      );

      const width = Math.min(
        rect.width,
        window.innerWidth - viewportPadding * 2
      );

      const left = Math.max(
        viewportPadding,
        Math.min(
          rect.left,
          window.innerWidth - width - viewportPadding
        )
      );

      const top =
        placement === "bottom"
          ? rect.bottom + gap
          : Math.max(
              viewportPadding,
              rect.top - maxHeight - gap
            );

      setMenuPosition({
        top,
        left,
        width,
        maxHeight,
        placement,
      });
    };

    updatePosition();

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, disabled]);

  useEffect(() => {
    if (open && searchable) {
      searchRef.current?.focus();
    }
  }, [open, searchable]);

  function selectOption(option: CustomSelectOption) {
    if (option.disabled) return;

    onChange(option.value);
    closeMenu();
  }

  return (
    <div
      ref={rootRef}
      className={`relative w-full ${className}`}
    >
      {label && (
        <label
          htmlFor={selectId}
          className={`mb-2 block text-sm font-semibold ${
            isDark ? "text-slate-200" : "text-slate-700"
          }`}
        >
          {label}
          {required && (
            <span className="ml-1 text-rose-500">*</span>
          )}
        </label>
      )}

      <button
        id={selectId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${selectId}-listbox` : undefined}
        onClick={() => {
          if (open) {
            closeMenu();
          } else {
            setOpen(true);
          }
        }}
        className={`group flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm outline-none transition-all duration-200
          ${
            isDark
              ? "border-white/10 bg-[#101a2e] text-white hover:border-[#c5a66b]/60 hover:bg-[#17243c]"
              : "border-slate-200 bg-white text-slate-800 shadow-sm hover:border-indigo-300 hover:shadow-md"
          }
          ${
            open
              ? isDark
                ? "border-[#c5a66b] ring-4 ring-[#c5a66b]/10"
                : "border-indigo-400 ring-4 ring-indigo-100"
              : ""
          }
          ${
            disabled
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer"
          }`}
      >
        <span
          className={
            selected
              ? "truncate font-semibold"
              : "truncate text-slate-400"
          }
        >
          {selected?.label || placeholder}
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          } ${
            isDark ? "text-[#c5a66b]" : "text-slate-400"
          }`}
        />
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && !disabled && menuPosition && (
              <motion.div
                ref={menuRef}
                initial={{
                  opacity: 0,
                  y: menuPosition.placement === "bottom" ? -6 : 6,
                  scale: 0.98,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: menuPosition.placement === "bottom" ? -5 : 5,
                  scale: 0.98,
                }}
                transition={{ duration: 0.16 }}
                style={{
                  position: "fixed",
                  top: menuPosition.top,
                  left: menuPosition.left,
                  width: menuPosition.width,
                  maxHeight: menuPosition.maxHeight,
                  zIndex: 9999,
                  transformOrigin:
                    menuPosition.placement === "bottom"
                      ? "top center"
                      : "bottom center",
                }}
                className={`overflow-hidden rounded-xl border shadow-2xl ${
                  isDark
                    ? "border-white/10 bg-[#111d35] shadow-black/40"
                    : "border-slate-200 bg-white shadow-slate-400/30"
                }`}
              >
                {searchable && (
                  <div
                    className={`border-b p-2 ${
                      isDark
                        ? "border-white/10"
                        : "border-slate-100"
                    }`}
                  >
                    <div className="relative">
                      <Search
                        size={15}
                        className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                          isDark
                            ? "text-slate-500"
                            : "text-slate-400"
                        }`}
                      />

                      <input
                        ref={searchRef}
                        type="search"
                        value={query}
                        onChange={(event) =>
                          setQuery(event.target.value)
                        }
                        placeholder="Search options..."
                        className={`w-full rounded-lg py-2 pl-9 pr-3 text-sm outline-none ${
                          isDark
                            ? "bg-[#0c1428] text-white placeholder:text-slate-500"
                            : "bg-slate-50 text-slate-800 placeholder:text-slate-400"
                        }`}
                      />
                    </div>
                  </div>
                )}

                <div
                  id={`${selectId}-listbox`}
                  role="listbox"
                  aria-label={label || placeholder}
                  style={{
                    maxHeight: Math.max(
                      80,
                      menuPosition.maxHeight -
                        (searchable ? 54 : 0)
                    ),
                  }}
                  className="overflow-y-auto overscroll-contain p-1.5"
                >
                  {filteredOptions.length === 0 ? (
                    <p
                      className={`px-3 py-5 text-center text-sm ${
                        isDark
                          ? "text-slate-400"
                          : "text-slate-500"
                      }`}
                    >
                      No matching options found
                    </p>
                  ) : (
                    filteredOptions.map((option) => {
                      const active =
                        option.value === String(value);

                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="option"
                          aria-selected={active}
                          disabled={option.disabled}
                          onClick={() => selectOption(option)}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors
                            ${
                              option.disabled
                                ? "cursor-not-allowed opacity-40"
                                : "cursor-pointer"
                            }
                            ${
                              active
                                ? isDark
                                  ? "bg-[#c5a66b]/10 text-[#dfc28a]"
                                  : "bg-indigo-50 text-indigo-700"
                                : isDark
                                  ? "text-slate-200 hover:bg-white/5"
                                  : "text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-medium">
                              {option.label}
                            </span>

                            {option.description && (
                              <span
                                className={`mt-0.5 block truncate text-xs ${
                                  isDark
                                    ? "text-slate-500"
                                    : "text-slate-400"
                                }`}
                              >
                                {option.description}
                              </span>
                            )}
                          </span>

                          {active && (
                            <Check
                              size={17}
                              className="shrink-0"
                            />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
