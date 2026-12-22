"use client";

import { cn } from "@matt-ui/utils";
import {
  CheckCircle2,
  FileText,
  GitBranch,
  Link2,
  PackageMinus,
  PackageOpen,
  RotateCcw,
  StickyNote,
} from "lucide-react";
import type { ReactNode } from "react";
import type {
  AgentHandoffItem,
  AgentHandoffItemKind,
  AgentHandoffLabels,
} from "./agent-handoff.types.js";
import { AGENT_HANDOFF_FOCUS_RING, AGENT_HANDOFF_KIND_META } from "./agent-handoff.variants.js";

export const KIND_ICON: Record<AgentHandoffItemKind, ReactNode> = {
  file: <FileText className="size-3" />,
  source: <Link2 className="size-3" />,
  fact: <CheckCircle2 className="size-3" />,
  decision: <GitBranch className="size-3" />,
  note: <StickyNote className="size-3" />,
};

const RestoreButton = ({ label, onRestore }: { label: string; onRestore: () => void }) => (
  <button
    type="button"
    onClick={onRestore}
    className={cn(
      "inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-md border-0 bg-transparent px-1 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      AGENT_HANDOFF_FOCUS_RING,
    )}
  >
    <RotateCcw aria-hidden="true" className="size-3" />
    {label}
  </button>
);

const HandoffItemRow = ({
  item,
  restoreLabel,
  onRestore,
}: {
  item: AgentHandoffItem;
  restoreLabel?: string;
  onRestore?: (id: string) => void;
}) => {
  const kind = item.kind ?? "note";
  const meta = AGENT_HANDOFF_KIND_META[kind];
  return (
    <li className="m-0 flex items-start gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded",
          item.lost ? "bg-muted text-muted-foreground" : meta.chip,
        )}
      >
        {KIND_ICON[kind]}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "m-0 text-[11px] leading-snug",
            item.lost
              ? "text-muted-foreground line-through decoration-rose-400/60"
              : "font-medium text-foreground",
          )}
        >
          {item.label}
        </p>
        {item.detail && (
          <p className="m-0 text-[10px] leading-snug text-muted-foreground">{item.detail}</p>
        )}
      </div>
      {item.lost && onRestore && restoreLabel && (
        <RestoreButton label={restoreLabel} onRestore={() => onRestore(item.id)} />
      )}
    </li>
  );
};

export const CarriedBlock = ({ items, label }: { items: AgentHandoffItem[]; label: string }) => {
  if (items.length === 0) return null;
  return (
    <div
      data-slot="agent-handoff-carried"
      className="rounded-lg border border-solid border-emerald-500/15 bg-palette-green/[0.05] px-2 py-1.5 dark:border-emerald-400/15 dark:bg-palette-green/[0.07]"
    >
      <p className="m-0 mb-1 flex items-center gap-1 text-[10px] font-medium text-emerald-800 dark:text-emerald-200">
        <PackageOpen aria-hidden="true" className="size-3" />
        {label}
        <span className="tabular-nums">{items.length}</span>
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((item) => (
          <HandoffItemRow key={item.id} item={item} />
        ))}
      </ul>
    </div>
  );
};

export const LostBlock = ({
  items,
  labels,
  onRestore,
}: {
  items: AgentHandoffItem[];
  labels: AgentHandoffLabels;
  onRestore?: (id: string) => void;
}) => {
  if (items.length === 0) return null;
  return (
    <div
      data-slot="agent-handoff-lost"
      className="rounded-lg border border-solid border-rose-500/15 bg-palette-red/[0.05] px-2 py-1.5 dark:border-rose-400/15 dark:bg-palette-red/[0.07]"
    >
      <p className="m-0 mb-1 flex items-center gap-1 text-[10px] font-medium text-rose-800 dark:text-rose-200">
        <PackageMinus aria-hidden="true" className="size-3" />
        {labels.lost}
        <span className="tabular-nums">{items.length}</span>
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {items.map((item) => (
          <HandoffItemRow
            key={item.id}
            item={item}
            restoreLabel={labels.restore}
            onRestore={onRestore}
          />
        ))}
      </ul>
    </div>
  );
};
