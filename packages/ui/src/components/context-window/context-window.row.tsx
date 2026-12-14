import { useId, useRef } from "react";
import { Check, ChevronDown, LoaderCircle, FoldVertical, X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { ContextPart } from "./context-window.types.js";
import { windowButton, windowPalette } from "./context-window.variants.js";
import { windowTokens } from "./context-window.field.js";

interface PartRowProps {
  row: ContextPart & { tokens: number };
  index: number;
  open: boolean;
  hovered?: string;
  pending?: string;
  saved: boolean;
  onHover: (id?: string) => void;
  toggle: () => void;
  remove: (itemId: string) => void;
  compact: () => void;
}

function canCompact(row: ContextPart & { tokens: number }) {
  return !row.locked && row.compact !== undefined && row.compact !== false && row.tokens > 0;
}
function CompactButton({ row, pending, saved, compact }: PartRowProps) {
  const working = pending === row.id;
  if (!(saved || working || canCompact(row))) return null;
  const label = saved ? "Compacted" : "Compact";
  const Icon = working ? LoaderCircle : saved ? Check : FoldVertical;
  return (
    <button
      type="button"
      aria-label={`${label} ${row.label}`}
      aria-busy={working}
      disabled={!!pending || saved}
      onClick={compact}
      className={cn(
        windowButton,
        "ml-auto h-6 shrink-0 px-1 text-muted-foreground pointer-coarse:min-w-11",
        saved && "text-success",
      )}
    >
      <Icon
        aria-hidden
        size={12}
        className={working ? "animate-spin motion-reduce:animate-none" : undefined}
      />
      <span className="@max-[310px]:hidden">{label}</span>
    </button>
  );
}
function WindowItems({ row, remove }: Pick<PartRowProps, "row" | "remove">) {
  return (
    <>
      {" "}
      {row.items?.map((item) => (
        <div
          key={item.id}
          className="flex min-h-7 items-center gap-2 pr-1.5 pl-[26px] text-[12px] text-muted-foreground"
        >
          <span className="min-w-0 flex-1 truncate" title={item.label}>
            {item.label}
          </span>
          <span>{windowTokens(item.tokens)}</span>
          {!row.locked && (
            <button
              type="button"
              aria-label={`Remove ${item.label}`}
              className={cn(
                windowButton,
                "size-5 shrink-0 hover:bg-destructive/10 hover:text-destructive pointer-coarse:min-w-11",
              )}
              onClick={() => {
                remove(item.id);
              }}
            >
              <X aria-hidden size={12} />
            </button>
          )}
        </div>
      ))}
    </>
  );
}
function FileGroup({
  row,
  open,
  toggle,
  remove,
  children,
}: PartRowProps & { children: React.ReactNode }) {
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
          remove={(id) => {
            trigger.current?.focus();
            remove(id);
          }}
        />
      </div>
    </>
  );
}
function PartLabel({ row, index }: PartRowProps) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "size-2 shrink-0 rounded-[2px] bg-current",
          windowPalette[index % windowPalette.length],
        )}
        style={row.color ? { color: row.color } : undefined}
      />
      <span className="truncate">{row.label}</span>
    </>
  );
}
export function WindowPartRow(props: PartRowProps) {
  const { row, open, hovered, onHover } = props;
  const current = hovered === row.id;
  const count = (
    <span
      className={cn(
        "min-w-11 text-right shrink-0 text-muted-foreground",
        current && "text-foreground",
      )}
    >
      {windowTokens(row.tokens)}
    </span>
  );
  return (
    <div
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
          <PartLabel {...props} />{" "}
          <ChevronDown
            aria-hidden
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
          <PartLabel {...props} />
          <span className="ml-auto flex items-center gap-3">
            <CompactButton {...props} />
            {count}
          </span>
        </div>
      )}
    </div>
  );
}
