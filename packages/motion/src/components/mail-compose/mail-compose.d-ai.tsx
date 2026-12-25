"use client";

import { Check, Sparkles, Zap } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef } from "react";
import type { MailComposeLabels, MailModel } from "./mail-compose.types.js";
import { MCMP_CLS } from "./mail-compose.variants.js";

const PIXEL_CELLS: readonly { x: number; y: number; active: boolean; delay: number }[] = [
  { x: 1, y: 1, active: true, delay: 0 },
  { x: 5, y: 1, active: false, delay: 0.1 },
  { x: 9, y: 1, active: true, delay: 0.2 },
  { x: 1, y: 5, active: false, delay: 0.15 },
  { x: 5, y: 5, active: true, delay: 0.3 },
  { x: 9, y: 5, active: true, delay: 0.25 },
  { x: 1, y: 9, active: true, delay: 0.4 },
  { x: 5, y: 9, active: false, delay: 0.35 },
  { x: 9, y: 9, active: true, delay: 0.45 },
];

export function AiPixelMatrix({ writing }: { writing: boolean }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {PIXEL_CELLS.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x}
          y={cell.y}
          width="3"
          height="3"
          rx="0.7"
          data-slot={writing && cell.active ? "mcmp-ai-dot-active" : undefined}
          style={writing && cell.active ? { animationDelay: `${cell.delay}s` } : undefined}
          fill={cell.active ? "var(--ui-signal)" : "var(--ui-palette-blue)"}
          opacity={cell.active ? 1 : 0.24}
        />
      ))}
    </svg>
  );
}

export function ModelGlyph({ model }: { model?: MailModel }) {
  if (model?.icon) return <span aria-hidden="true">{model.icon}</span>;
  if (model?.id === "fast") {
    return <Zap size={13} strokeWidth={2} aria-hidden="true" className="text-palette-amber" />;
  }
  if (model?.id === "balanced") {
    return <Sparkles size={13} strokeWidth={2} aria-hidden="true" className="text-palette-teal" />;
  }
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className="text-palette-orange"
    >
      <path
        d="M7 1.2L8.4 4.8L12.2 3.8L9.6 6.8L12.8 8.8L8.9 9.1L9.4 12.8L7 10.1L4.6 12.8L5.1 9.1L1.2 8.8L4.4 6.8L1.8 3.8L5.6 4.8L7 1.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function nextMenuIndex(key: string, current: number, count: number): number | null {
  if (key === "ArrowDown") return (current + 1 + count) % count;
  if (key === "ArrowUp") return (current - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

function ModelMenuItem({
  model,
  selected,
  setRef,
  onSelect,
}: {
  model: MailModel;
  selected: boolean;
  setRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
}) {
  return (
    <li role="none">
      <button
        ref={setRef}
        type="button"
        role="menuitemradio"
        aria-checked={selected}
        data-slot="mcmp-model-option"
        onClick={onSelect}
        className={MCMP_CLS.modelOption}
      >
        <ModelGlyph model={model} />
        <span className="min-w-0 flex-1 truncate font-medium">{model.label}</span>
        {selected ? (
          <Check size={12} strokeWidth={2.3} aria-hidden="true" className="text-signal" />
        ) : null}
      </button>
    </li>
  );
}

export function ModelMenu(p: {
  models: readonly MailModel[];
  activeId?: string;
  labels: MailComposeLabels;
  onSelect: (model: MailModel) => void;
  onClose: () => void;
}) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const idx = Math.max(
      0,
      p.models.findIndex((m) => m.id === p.activeId),
    );
    itemRefs.current[idx]?.focus();
  }, [p.models, p.activeId]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      p.onClose();
      return;
    }
    const current = itemRefs.current.findIndex((el) => el === document.activeElement);
    const next = nextMenuIndex(e.key, current, p.models.length);
    if (next === null) return;
    e.preventDefault();
    itemRefs.current[next]?.focus();
  };

  return (
    <ul
      role="menu"
      data-slot="mcmp-model-menu"
      aria-label={p.labels.selectModel}
      onKeyDown={onMenuKeyDown}
      className={MCMP_CLS.modelMenu}
    >
      {p.models.map((model, idx) => (
        <ModelMenuItem
          key={model.id}
          model={model}
          selected={model.id === p.activeId}
          setRef={(el) => {
            itemRefs.current[idx] = el;
          }}
          onSelect={() => p.onSelect(model)}
        />
      ))}
    </ul>
  );
}
