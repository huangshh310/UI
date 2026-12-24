import {
  BadgeCheck,
  CalendarClock,
  FolderKanban,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  PlaySquare,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { resolveMarkCells, resolveMarkTone } from "./agent-ops-sidebar.a-model.js";
import type {
  AgentOpsMarkTone,
  AgentOpsNavIcon,
  AgentOpsToolTone,
} from "./agent-ops-sidebar.types.js";
import { markCellColorClass } from "./agent-ops-sidebar.variants.js";

const MARK_CELL_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
const TWINKLE_DELAYS = [0, 0.24, 0.12, 0.36, 0.48, 0.18, 0.3, 0.42, 0.08] as const;

export function DefaultWorkspaceGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
      <rect x="9.5" y="2" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.55" />
      <rect x="2" y="9.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.55" />
      <rect x="9.5" y="9.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

export function renderNavGlyph(icon: AgentOpsNavIcon | ReactNode | undefined): ReactNode {
  if (icon && typeof icon !== "string") return icon;
  switch (icon) {
    case "search":
      return <Search size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "agents":
      return <LayoutGrid size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "runs":
      return <PlaySquare size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "approvals":
      return <BadgeCheck size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "schedules":
      return <CalendarClock size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "folder":
      return <FolderKanban size={15} strokeWidth={1.75} aria-hidden="true" />;
    case "shield":
      return <ShieldCheck size={15} strokeWidth={1.75} aria-hidden="true" />;
    default:
      return <LayoutGrid size={15} strokeWidth={1.75} aria-hidden="true" />;
  }
}

export function SidebarFoldGlyph({ collapsed }: { collapsed: boolean }) {
  return collapsed ? (
    <PanelLeftOpen size={15} strokeWidth={1.75} aria-hidden="true" />
  ) : (
    <PanelLeftClose size={15} strokeWidth={1.75} aria-hidden="true" />
  );
}

export function FilterGlyph() {
  return <SlidersHorizontal size={13} strokeWidth={1.75} aria-hidden="true" />;
}

export function SettingsGlyph() {
  return <Settings size={15} strokeWidth={1.75} aria-hidden="true" />;
}

const MailToolSvg = () => (
  <>
    <rect
      x="1.5"
      y="3"
      width="11"
      height="8"
      rx="1.8"
      fill="var(--ui-palette-red)"
      opacity="0.16"
    />
    <path
      d="M2.2 4.2L7 7.6L11.8 4.2"
      stroke="var(--ui-palette-red)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2.2 4.2V9.8"
      stroke="var(--ui-palette-blue)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M11.8 4.2V9.8"
      stroke="var(--ui-palette-green)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </>
);

const CrmToolSvg = () => (
  <>
    <circle cx="7" cy="7" r="2.2" stroke="var(--ui-palette-orange)" strokeWidth="1.5" />
    <circle cx="11.2" cy="3.2" r="1.3" fill="var(--ui-palette-orange)" />
    <circle cx="3" cy="10.8" r="1.3" fill="var(--ui-palette-amber)" />
    <path
      d="M8.6 5.5L10.3 4.1M5.4 8.5L3.9 9.9"
      stroke="var(--ui-palette-orange)"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </>
);

const ChatToolSvg = () => (
  <>
    <rect x="2.2" y="2.2" width="4" height="4" rx="1.2" fill="var(--ui-palette-cyan)" />
    <rect x="7.8" y="2.2" width="4" height="4" rx="1.2" fill="var(--ui-palette-green)" />
    <rect x="2.2" y="7.8" width="4" height="4" rx="1.2" fill="var(--ui-palette-pink)" />
    <rect x="7.8" y="7.8" width="4" height="4" rx="1.2" fill="var(--ui-palette-amber)" />
  </>
);

const BillingToolSvg = () => (
  <>
    <rect x="1.8" y="2.2" width="10.4" height="9.6" rx="2.2" fill="var(--ui-palette-purple)" />
    <path
      d="M4.6 5.6H9.4M4.6 8.4H7.8"
      stroke="var(--ui-primary-foreground)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </>
);

const DocsToolSvg = () => (
  <>
    <rect
      x="2.4"
      y="1.8"
      width="9.2"
      height="10.4"
      rx="1.8"
      stroke="var(--ui-foreground)"
      strokeWidth="1.3"
    />
    <path
      d="M4.8 5H9.2M4.8 7.5H9.2M4.8 9.8H7.4"
      stroke="var(--ui-foreground)"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </>
);

const CodeToolSvg = () => (
  <>
    <path
      d="M4.8 4.4L2.2 7L4.8 9.6"
      stroke="var(--ui-palette-teal)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.2 4.4L11.8 7L9.2 9.6"
      stroke="var(--ui-palette-blue)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);

const WebhookToolSvg = () => (
  <>
    <circle cx="4.2" cy="9.5" r="1.8" stroke="var(--ui-palette-purple)" strokeWidth="1.4" />
    <circle cx="9.8" cy="9.5" r="1.8" stroke="var(--ui-palette-pink)" strokeWidth="1.4" />
    <circle cx="7" cy="4.2" r="1.8" stroke="var(--ui-palette-blue)" strokeWidth="1.4" />
  </>
);

const DbToolSvg = () => (
  <>
    <ellipse cx="7" cy="3.6" rx="4.2" ry="1.6" stroke="var(--ui-palette-green)" strokeWidth="1.3" />
    <path
      d="M2.8 3.6V10.2C2.8 11.1 4.7 11.8 7 11.8C9.3 11.8 11.2 11.1 11.2 10.2V3.6"
      stroke="var(--ui-palette-green)"
      strokeWidth="1.3"
    />
  </>
);

const TOOL_SVG_MAP: Record<AgentOpsToolTone, () => ReactNode> = {
  mail: MailToolSvg,
  crm: CrmToolSvg,
  chat: ChatToolSvg,
  billing: BillingToolSvg,
  docs: DocsToolSvg,
  code: CodeToolSvg,
  webhook: WebhookToolSvg,
  db: DbToolSvg,
};

export function ToolToneGlyph({ tone }: { tone: AgentOpsToolTone }) {
  const Body = TOOL_SVG_MAP[tone];
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <Body />
    </svg>
  );
}

export function AgentPixelMark({
  pattern,
  tone,
  index,
  enabled,
  busy,
  reducedMotion,
}: {
  pattern?: readonly number[];
  tone?: AgentOpsMarkTone;
  index: number;
  enabled: boolean;
  busy: boolean;
  reducedMotion: boolean;
}) {
  const litCells = resolveMarkCells(pattern, index);
  const cellColor = markCellColorClass(resolveMarkTone(tone, index));
  const animateBusy = enabled && busy && !reducedMotion;

  return (
    <span
      aria-hidden="true"
      data-busy={animateBusy ? "true" : undefined}
      className={`grid size-4 shrink-0 grid-cols-3 place-content-center gap-[1.5px] transition-opacity duration-200 ${
        enabled ? "opacity-100" : "opacity-40"
      }`}
    >
      {MARK_CELL_INDICES.map((cell) => {
        const isLit = litCells.has(cell);
        if (!isLit)
          return <span key={cell} className="size-[3px] rounded-[0.75px] bg-transparent" />;
        if (!animateBusy) {
          return <span key={cell} className={`size-[3px] rounded-[0.75px] ${cellColor}`} />;
        }
        return (
          <motion.span
            key={cell}
            className={`size-[3px] rounded-[0.75px] ${cellColor}`}
            animate={{ opacity: [1, 0.25, 1] }}
            transition={{
              duration: 1.2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: TWINKLE_DELAYS[cell] ?? 0,
            }}
          />
        );
      })}
    </span>
  );
}
