import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, FoldVertical, LoaderCircle, X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { resolvePaletteSwatch } from "./context-window.field.js";
import type { WindowRow } from "./context-window.state.js";
import type { ContextWindowLabels } from "./context-window.types.js";
import { windowButton, windowPalette } from "./context-window.variants.js";

export interface PartRowProps {
  row: WindowRow;
  index: number;
  open: boolean;
  hovered?: string;
  pending?: string;
  saved: boolean;
  canRemove: boolean;
  canTriggerCompact: boolean;
  palette: readonly string[];
  format: (tokens: number) => string;
  labels: ContextWindowLabels;
  onHover: (id?: string) => void;
  toggle: () => void;
  remove: (itemId: string) => void;
  compact: () => void;
}

function canCompactRow(row: WindowRow, canTriggerCompact: boolean) {
  return canTriggerCompact && !row.locked && Boolean(row.compact) && row.tokens > 0;
}

function CompactButton({ row, pending, saved, canTriggerCompact, labels, compact }: PartRowProps) {
  const working = pending === row.id;
  if (!(saved || working || canCompactRow(row, canTriggerCompact))) return null;
  const label = saved ? labels.compacted : labels.compact;
  const Icon = working ? LoaderCircle : saved ? Check : FoldVertical;
  return (
    <button
      type="button"
      data-slot="context-window-compact"
      aria-label={labels.compactAria(label, row.label)}
      aria-busy={working}
      disabled={Boolean(pending) || saved}
      onClick={compact}
      className={cn(
        windowButton,
        "ml-auto h-6 shrink-0 px-1 text-muted-foreground pointer-coarse:min-w-11",
        saved && "text-success",
      )}
    >
      <Icon
        aria-hidden="true"
        size={12}
        className={working ? "animate-spin motion-reduce:animate-none" : undefined}
      />
      <span className="@max-[310px]:hidden">{label}</span>
    </button>
  );
}

function WindowItems({
  row,
  canRemove,
  format,
  labels,
  remove,
}: Pick<PartRowProps, "row" | "canRemove" | "format" | "labels" | "remove">) {
  return (
    <div data-slot="context-window-items">
      {row.items?.map((item) => (
        <div
          key={item.id}
          className="flex min-h-7 items-center gap-2 pr-1.5 pl-[26px] text-[12px] text-muted-foreground"
        >
          <span className="min-w-0 flex-1 truncate" title={item.label}>
            {item.label}
          </span>
          <span>{format(item.tokens)}</span>
          {canRemove && !row.locked && (
            <button
              type="button"
              data-slot="context-window-remove"
              aria-label={labels.removeItemAria(item.label)}
              className={cn(
                windowButton,
                "size-5 shrink-0 hover:bg-destructive/10 hover:text-destructive pointer-coarse:min-w-11",
              )}
              onClick={() => remove(item.id)}
            >
              <X aria-hidden="true" size={12} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function FileGroup({
  row,
  open,
  canRemove,
  format,
  labels,
  toggle,
  remove,
  children,
}: PartRowProps & { children: ReactNode }) {
  const group = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={cn(
          windowButton,
          "h-8 w-full justify-start gap-2.5 px-2 text-[13px] font-normal hover:bg-transparent",
        )}
        aria-expanded={open}
        aria-controls={group}
        onClick={toggle}
      >
        {children}
      </button>
      <div
        id={group}
        hidden={!open}
        className="pb-1.5 animate-[matt-window-reveal_var(--ui-duration-fast)_ease-out] motion-reduce:animate-none"
      >
        <WindowItems
          row={row}
          canRemove={canRemove}
          format={format}
          labels={labels}
          remove={(id) => {
            trigger.current?.focus();
            remove(id);
          }}
        />
      </div>
    </>
  );
}

function PartLabel({ row, index, palette }: Pick<PartRowProps, "row" | "index" | "palette">) {
  const swatch = resolvePaletteSwatch(row.color, index, palette);
  return (
    <>
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-[2px] bg-current", swatch.className)}
        style={swatch.style}
      />
      <span className="truncate">{row.label}</span>
    </>
  );
}

const RowTokenCount = ({ text, active }: { text: string; active: boolean }) => (
  <span
    className={cn(
      "min-w-11 shrink-0 text-right text-muted-foreground",
      active && "text-foreground",
    )}
  >
    {text}
  </span>
);

export function WindowPartRow(props: PartRowProps) {
  const { row, open, hovered, format, onHover } = props;
  const current = hovered === row.id;
  const count = <RowTokenCount text={format(row.tokens)} active={current} />;
  return (
    <div
      data-slot="context-window-row"
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onHover(row.id);
      }}
      onPointerLeave={() => onHover()}
      className={cn(
        "rounded-md transition-colors duration-(--ui-duration-fast)",
        current && "bg-foreground/[0.035]",
        hovered && !current && "text-muted-foreground",
      )}
    >
      {row.items ? (
        <FileGroup {...props}>
          <PartLabel row={row} index={props.index} palette={props.palette ?? windowPalette} />
          <ChevronDown
            aria-hidden="true"
            size={12}
            className={cn(
              "-ml-1.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
              open && "rotate-180",
            )}
          />
          <span className="ml-auto">{count}</span>
        </FileGroup>
      ) : (
        <div className="flex h-8 items-center gap-2.5 px-2 pointer-coarse:h-11">
          <PartLabel row={row} index={props.index} palette={props.palette ?? windowPalette} />
          <span className="ml-auto flex items-center gap-3">
            <CompactButton {...props} />
            {count}
          </span>
        </div>
      )}
    </div>
  );
}
