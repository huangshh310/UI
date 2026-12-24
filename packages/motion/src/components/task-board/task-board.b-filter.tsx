import { Check, ListFilter } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import type {
  TaskBoardStyleVariant,
  TaskBoardTextLabels,
  TaskLabelDef,
} from "./task-board.types.js";
import { taskBoardToolBtnClass } from "./task-board.variants.js";

export interface LabelFilterPopoverProps {
  labels: readonly TaskLabelDef[];
  selectedLabels: ReadonlySet<string>;
  variant: TaskBoardStyleVariant;
  text: TaskBoardTextLabels;
  onToggleLabel: (labelId: string) => void;
  onClearLabels: () => void;
}

const nextMenuIndex = (key: string, index: number, count: number): number | undefined => {
  if (key === "ArrowDown") return (index + 1) % count;
  if (key === "ArrowUp") return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return undefined;
};

function useDismissPopover(
  open: boolean,
  wrapRef: MutableRefObject<HTMLDivElement | null>,
  triggerRef: MutableRefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onClose();
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, open, triggerRef, wrapRef]);
}

function FilterMenuOption({
  item,
  checked,
  onMountEl,
  onToggle,
  onKeyDown,
}: {
  item: TaskLabelDef;
  checked: boolean;
  onMountEl: (el: HTMLButtonElement | null) => void;
  onToggle: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={onMountEl}
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      onClick={onToggle}
      onKeyDown={onKeyDown}
      className="flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-xs text-foreground transition-colors outline-none hover:bg-secondary/80 focus-visible:bg-secondary/80 [@media(pointer:coarse)]:py-2.5"
    >
      <span className="inline-flex items-center gap-2 truncate">
        <span
          aria-hidden="true"
          style={{ backgroundColor: item.color }}
          className="size-2 shrink-0 rounded-full"
        />
        <span className="truncate">{item.label}</span>
      </span>
      <Check
        aria-hidden="true"
        className={`size-3.5 shrink-0 ${checked ? "text-signal opacity-100" : "opacity-0"}`}
        strokeWidth={2}
      />
    </button>
  );
}

function FilterMenuList({
  labels,
  selectedLabels,
  text,
  onToggleLabel,
  onClearLabels,
}: Omit<LabelFilterPopoverProps, "variant">) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIdx = nextMenuIndex(event.key, index, labels.length);
    if (nextIdx === undefined) return;
    event.preventDefault();
    itemRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="menu"
      aria-label={text.filterButtonLabel}
      className="absolute right-0 z-(--ui-z-dropdown) mt-1.5 min-w-[200px] rounded-xl bg-popover p-1.5 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_-4px_rgba(0,0,0,0.12)]"
    >
      {labels.map((item, index) => (
        <FilterMenuOption
          key={item.id}
          item={item}
          checked={selectedLabels.has(item.id)}
          onMountEl={(el) => {
            itemRefs.current[index] = el;
          }}
          onToggle={() => onToggleLabel(item.id)}
          onKeyDown={(event) => onMenuKeyDown(event, index)}
        />
      ))}
      {selectedLabels.size > 0 ? (
        <div className="mt-1 border-t border-border pt-1">
          <button
            type="button"
            onClick={onClearLabels}
            className="flex w-full cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-secondary/70 hover:text-foreground"
          >
            {text.clearFilterLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function LabelFilterPopover(props: LabelFilterPopoverProps) {
  const { labels, selectedLabels, variant, text, onToggleLabel, onClearLabels } = props;
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  useDismissPopover(open, wrapRef, triggerRef, () => setOpen(false));

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={text.filterButtonLabel}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          setOpen(true);
        }}
        className={taskBoardToolBtnClass(variant, selectedLabels.size > 0 || open)}
      >
        <ListFilter aria-hidden="true" className="size-3.5" strokeWidth={1.6} />
        {variant === "clean" ? (
          <span className="hidden @[420px]:inline">{text.filterButtonLabel}</span>
        ) : null}
        {selectedLabels.size > 0 ? (
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-signal text-[10px] leading-none font-semibold text-white tabular-nums">
            {selectedLabels.size}
          </span>
        ) : null}
      </button>
      {open ? (
        <FilterMenuList
          labels={labels}
          selectedLabels={selectedLabels}
          text={text}
          onToggleLabel={onToggleLabel}
          onClearLabels={onClearLabels}
        />
      ) : null}
    </div>
  );
}
