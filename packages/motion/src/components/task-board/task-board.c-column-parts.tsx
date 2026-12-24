import { Plus } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { StatusGlyph } from "./task-board.a-icons.js";
import { formatColumnCount } from "./task-board.a-model.js";
import type { TaskBoardStyleVariant, TaskStatusColumn } from "./task-board.types.js";

export function InlineQuickAdd({
  placeholder,
  onSubmit,
  onCancel,
}: {
  placeholder: string;
  onSubmit: (title: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const commit = () => {
    const trimmed = value.trim();
    if (trimmed) onSubmit(trimmed);
    else onCancel();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  };

  return (
    <div className="mb-2 rounded-[10px] bg-card p-2 shadow-[0_0_0_1px_var(--ui-signal),0_2px_6px_rgba(0,0,0,0.06)]">
      <input
        ref={inputRef}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
        className="box-border w-full border-0 bg-transparent px-1 py-0.5 text-[13px] leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

export function ColumnHeader({
  column,
  count,
  variant,
  addAriaLabel,
  onStartAdd,
}: {
  column: TaskStatusColumn;
  count: number;
  variant: TaskBoardStyleVariant;
  addAriaLabel: string;
  onStartAdd: () => void;
}) {
  const badge = formatColumnCount(count);
  if (variant === "classic") {
    return (
      <div className="mb-2 flex h-9 items-center justify-between gap-2 px-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <StatusGlyph icon={column.icon} variant="classic" />
          <h3 title={column.label} className="m-0 truncate text-[13px] font-medium text-foreground">
            {column.label}
          </h3>
          <span className="text-xs text-muted-foreground tabular-nums">{badge}</span>
        </div>
        <button
          type="button"
          aria-label={addAriaLabel}
          onClick={onStartAdd}
          className="inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors outline-none hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <Plus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        </button>
      </div>
    );
  }
  return (
    <div className="mb-2 grid h-9 grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-2 px-1.5">
      <StatusGlyph icon={column.icon} variant="clean" />
      <h3
        title={column.label}
        className="m-0 truncate text-center text-[11px] leading-4 font-medium tracking-[0.08em] text-muted-foreground uppercase"
      >
        {column.label}
      </h3>
      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-secondary/90 px-1.5 text-[11px] leading-none font-medium text-muted-foreground tabular-nums">
        {badge}
      </span>
    </div>
  );
}

export function ColumnFooterActions({
  remaining,
  variant,
  columnLabel,
  showMoreLabel,
  addAriaLabel,
  addBtnRef,
  onShowMore,
  onStartAdd,
}: {
  remaining: number;
  variant: TaskBoardStyleVariant;
  columnLabel: string;
  showMoreLabel: string;
  addAriaLabel: string;
  addBtnRef: RefObject<HTMLButtonElement | null>;
  onShowMore: () => void;
  onStartAdd: () => void;
}) {
  return (
    <>
      {remaining > 0 ? (
        <button
          type="button"
          onClick={onShowMore}
          className="mt-2 w-full cursor-pointer appearance-none rounded-lg border-0 bg-transparent py-1.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-card hover:text-foreground"
        >
          {showMoreLabel}
        </button>
      ) : null}
      {variant === "clean" ? (
        <button
          ref={addBtnRef}
          type="button"
          aria-label={addAriaLabel}
          title={columnLabel}
          onClick={onStartAdd}
          className="mt-2 inline-flex h-[26px] w-full cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) outline-none group-focus-within/col:opacity-100 group-hover/col:opacity-100 hover:bg-card hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none [@media(hover:none)]:opacity-100 [@media(pointer:coarse)]:h-9"
        >
          <Plus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        </button>
      ) : null}
    </>
  );
}
