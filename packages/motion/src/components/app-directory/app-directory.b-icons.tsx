import {
  BarChart3,
  Calendar,
  Code2,
  CreditCard,
  FileText,
  FolderKanban,
  HardDrive,
  LayoutGrid,
  Link2,
  MessageSquare,
  Palette,
  Star,
  Unlink2,
  Users,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import type { AppDirectoryCategoryIcon, AppDirectoryStatusFilter } from "./app-directory.types.js";

const CATEGORY_ICON_MAP: Record<AppDirectoryCategoryIcon, () => ReactNode> = {
  star: () => <Star size={14} strokeWidth={1.6} aria-hidden="true" />,
  grid: () => <LayoutGrid size={14} strokeWidth={1.6} aria-hidden="true" />,
  analytics: () => <BarChart3 size={14} strokeWidth={1.6} aria-hidden="true" />,
  automation: () => <Zap size={14} strokeWidth={1.6} aria-hidden="true" />,
  billing: () => <CreditCard size={14} strokeWidth={1.6} aria-hidden="true" />,
  communication: () => <MessageSquare size={14} strokeWidth={1.6} aria-hidden="true" />,
  crm: () => <Users size={14} strokeWidth={1.6} aria-hidden="true" />,
  design: () => <Palette size={14} strokeWidth={1.6} aria-hidden="true" />,
  development: () => <Code2 size={14} strokeWidth={1.6} aria-hidden="true" />,
  docs: () => <FileText size={14} strokeWidth={1.6} aria-hidden="true" />,
  product: () => <FolderKanban size={14} strokeWidth={1.6} aria-hidden="true" />,
  scheduling: () => <Calendar size={14} strokeWidth={1.6} aria-hidden="true" />,
  storage: () => <HardDrive size={14} strokeWidth={1.6} aria-hidden="true" />,
};

export function renderCategoryGlyph(
  icon: AppDirectoryCategoryIcon | ReactNode | undefined,
): ReactNode {
  if (icon && typeof icon !== "string") return icon;
  const renderer = icon ? CATEGORY_ICON_MAP[icon as AppDirectoryCategoryIcon] : undefined;
  return renderer ? renderer() : <LayoutGrid size={14} strokeWidth={1.6} aria-hidden="true" />;
}

export function StatusFilterIcon({ filter }: { filter: AppDirectoryStatusFilter }) {
  if (filter === "connected") return <Link2 size={14} strokeWidth={1.6} aria-hidden="true" />;
  if (filter === "disconnected") return <Unlink2 size={14} strokeWidth={1.6} aria-hidden="true" />;
  return <LayoutGrid size={14} strokeWidth={1.6} aria-hidden="true" />;
}

export function VerifiedScallopBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center text-signal" title={label}>
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 1.4L9.7 2.8L11.9 2.5L12.6 4.6L14.6 5.6L14.1 7.8L15.1 9.8L13.5 11.4L13.4 13.6L11.2 14L9.6 15.5L7.6 14.5L5.4 15.1L4.2 13.3L2 12.8L2 10.6L0.8 8.7L2 6.8L2 4.6L4.2 4.1L5.4 2.3L7.6 2.9L8 1.4Z"
          fill="currentColor"
        />
        <path
          d="M5.4 8.2L7.2 10L10.8 6.4"
          stroke="var(--ui-signal-foreground)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function ConnectSpinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-3 shrink-0 animate-spin rounded-full border-[1.5px] border-current border-t-transparent motion-reduce:animate-none"
    />
  );
}
