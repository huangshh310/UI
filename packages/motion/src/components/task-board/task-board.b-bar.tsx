import { ChevronRight, Rows3, Search, Star } from "lucide-react";
import { LabelFilterPopover } from "./task-board.b-filter.js";
import type {
  TaskBoardStyleVariant,
  TaskBoardTextLabels,
  TaskLabelDef,
} from "./task-board.types.js";
import { taskBoardToolBtnClass } from "./task-board.variants.js";

export interface TaskBoardBarProps {
  path: readonly string[];
  variant: TaskBoardStyleVariant;
  favorite: boolean;
  query: string;
  compact: boolean;
  visibleCount: number;
  totalCount: number;
  filtered: boolean;
  labels: readonly TaskLabelDef[];
  selectedLabels: ReadonlySet<string>;
  text: TaskBoardTextLabels;
  onToggleFavorite: () => void;
  onQueryChange: (next: string) => void;
  onToggleLabel: (labelId: string) => void;
  onClearLabels: () => void;
  onToggleCompact: () => void;
}

function BreadcrumbNav({
  path,
  variant,
}: {
  path: readonly string[];
  variant: TaskBoardStyleVariant;
}) {
  return (
    <nav aria-label="看板路径" className="flex min-w-0 items-center gap-1 text-xs">
      {path.map((segment, index) => {
        const isLast = index === path.length - 1;
        const hiddenOnTiny = path.length > 2 && index === 0;
        return (
          <span
            key={`${segment}-${index}`}
            className={`inline-flex min-w-0 items-center gap-1 ${
              hiddenOnTiny ? "hidden @[420px]:inline-flex" : ""
            }`}
          >
            {index > 0 ? (
              variant === "classic" ? (
                <ChevronRight
                  aria-hidden="true"
                  className="size-3 shrink-0 text-muted-foreground"
                />
              ) : (
                <span aria-hidden="true" className="text-muted-foreground">
                  /
                </span>
              )
            ) : null}
            <span
              title={segment}
              aria-current={isLast ? "page" : undefined}
              className={`truncate ${isLast ? "font-medium text-foreground" : "text-muted-foreground"}`}
            >
              {segment}
            </span>
          </span>
        );
      })}
    </nav>
  );
}

function BreadcrumbGroup({
  path,
  variant,
  favorite,
  text,
  onToggleFavorite,
}: Pick<TaskBoardBarProps, "path" | "variant" | "favorite" | "text" | "onToggleFavorite">) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      {variant === "classic" ? (
        <span aria-hidden="true" className="mr-1 inline-flex items-end gap-[2px] text-signal">
          <span className="h-3 w-[3px] rounded-full bg-current" />
          <span className="h-2.5 w-[3px] rounded-full bg-current opacity-80" />
          <span className="h-3.5 w-[3px] rounded-full bg-current" />
        </span>
      ) : null}
      <BreadcrumbNav path={path} variant={variant} />
      <button
        type="button"
        aria-pressed={favorite}
        aria-label={favorite ? text.favoriteRemoveLabel : text.favoriteAddLabel}
        onClick={onToggleFavorite}
        className="inline-flex size-6.5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Star
          aria-hidden="true"
          strokeWidth={1.6}
          className={`size-3.5 ${favorite ? "fill-palette-amber text-palette-amber" : ""}`}
        />
      </button>
    </div>
  );
}

function SearchField({
  query,
  variant,
  text,
  onQueryChange,
}: Pick<TaskBoardBarProps, "query" | "variant" | "text" | "onQueryChange">) {
  return (
    <label className="relative flex flex-1 items-center @[600px]:w-[168px] @[600px]:flex-initial">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        strokeWidth={1.6}
      />
      <input
        type="search"
        value={query}
        aria-label={text.searchAriaLabel}
        placeholder={text.searchPlaceholder}
        onChange={(event) => onQueryChange(event.target.value)}
        className={`box-border h-[30px] w-full rounded-lg border-0 pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-ring [@media(pointer:coarse)]:h-9 ${
          variant === "classic"
            ? "bg-secondary/75"
            : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] focus-visible:shadow-[0_0_0_1px_var(--ui-border-strong)]"
        }`}
      />
    </label>
  );
}

function ToolbarControls(props: TaskBoardBarProps) {
  const { variant, compact, text, onToggleCompact } = props;
  return (
    <div className="flex flex-1 items-center justify-end gap-1.5 @[600px]:flex-initial">
      {variant === "clean" ? (
        <span className="mr-1 hidden text-xs text-muted-foreground tabular-nums @[520px]:inline">
          {text.countSummary(props.visibleCount, props.totalCount, props.filtered)}
        </span>
      ) : null}
      <SearchField
        query={props.query}
        variant={variant}
        text={text}
        onQueryChange={props.onQueryChange}
      />
      {props.labels.length > 0 ? (
        <LabelFilterPopover
          labels={props.labels}
          selectedLabels={props.selectedLabels}
          variant={variant}
          text={text}
          onToggleLabel={props.onToggleLabel}
          onClearLabels={props.onClearLabels}
        />
      ) : null}
      <button
        type="button"
        aria-pressed={compact}
        aria-label={text.compactButtonLabel}
        onClick={onToggleCompact}
        className={taskBoardToolBtnClass(variant, compact)}
      >
        <Rows3 aria-hidden="true" className="size-3.5" strokeWidth={1.6} />
        {variant === "clean" ? (
          <span className="hidden @[420px]:inline">{text.compactButtonLabel}</span>
        ) : null}
      </button>
    </div>
  );
}

export function TaskBoardBar(props: TaskBoardBarProps) {
  if (props.variant === "classic") {
    return (
      <header className="flex flex-col">
        <div className="flex h-12 items-center justify-between gap-2 border-b border-border px-4">
          <BreadcrumbGroup
            path={props.path}
            variant={props.variant}
            favorite={props.favorite}
            text={props.text}
            onToggleFavorite={props.onToggleFavorite}
          />
        </div>
        <div className="flex min-h-[46px] flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <span className="text-xs text-muted-foreground tabular-nums">
            {props.text.countSummary(props.visibleCount, props.totalCount, props.filtered)}
          </span>
          <ToolbarControls {...props} />
        </div>
      </header>
    );
  }

  return (
    <header className="flex min-h-[52px] flex-wrap items-center justify-between gap-2.5 px-4 py-2">
      <BreadcrumbGroup
        path={props.path}
        variant={props.variant}
        favorite={props.favorite}
        text={props.text}
        onToggleFavorite={props.onToggleFavorite}
      />
      <ToolbarControls {...props} />
    </header>
  );
}
