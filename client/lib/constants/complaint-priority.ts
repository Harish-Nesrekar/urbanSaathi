export const PRIORITY_CONFIG = {
  CRITICAL: {
    label: "Critical",
    color: "#DC2626",
    background: "#FEE2E2",
    text: "#991B1B",
  },
  HIGH: {
    label: "High",
    color: "#EA580C",
    background: "#FFEDD5",
    text: "#9A3412",
  },
  MEDIUM: {
    label: "Medium",
    color: "#D97706",
    background: "#FEF3C7",
    text: "#92400E",
  },
  LOW: {
    label: "Low",
    color: "#2563EB",
    background: "#DBEAFE",
    text: "#1E40AF",
  },
} as const;

export type ComplaintPriority = keyof typeof PRIORITY_CONFIG;

export function getPriorityConfig(priority?: string) {
  const key = priority?.toUpperCase() as ComplaintPriority;
  return PRIORITY_CONFIG[key] ?? PRIORITY_CONFIG.MEDIUM;
}