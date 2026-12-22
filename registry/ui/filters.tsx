// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Filters：结构化多条件筛选胶囊条，支持字段追加、运算符切换、弹层值编辑与一键清空。
 */

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { ArrowUp, Check, ChevronDown, Plus, Square, X } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export const DEFAULT_FILTERS_LABELS: FiltersLabels = {
  add: "添加筛选",
  clear: "清空筛选",
  operatorIs: "是",
  operatorIsNot: "不是",
  operatorContains: "包含",
  operatorGt: "大于",
  operatorLt: "小于",
  operatorTrigger: (field, operator) => `${field} 运算符：${operator}`,
  editValue: (field) => `编辑 ${field} 筛选值`,
  valuePlaceholder: "输入筛选值…",
  selectValue: "选择值",
  inputValue: "输入值",
  remove: (field) => `移除 ${field} 筛选`,
};

export const filterPillVariants = cva(
  "inline-flex items-stretch overflow-hidden rounded-full border border-solid border-border/90 bg-card font-sans text-foreground shadow-[inset_0_1px_0_var(--ui-specular),0_1px_3px_color-mix(in_oklab,var(--ui-shadow-color)_6%,transparent)]",
  {
    variants: {
      size: {
        default: "h-8 text-xs",
        sm: "h-7 text-[11px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const FILTER_POPUP_CLASS =
  "min-w-44 rounded-xl border border-solid border-border/85 bg-popover p-1.5 text-popover-foreground shadow-[0_14px_34px_-12px_rgba(0,0,0,0.2)] backdrop-blur-xl outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:scale-[0.98] data-ending-style:opacity-0 motion-reduce:transition-none dark:border-white/12 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.72)]";

export const FILTER_OPTION_BTN_CLASS =
  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left font-sans text-xs text-foreground transition-colors duration-(--ui-duration-instant) hover:bg-accent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
export type FilterOperator = "is" | "is_not" | "contains" | "gt" | "lt";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterFieldConfig {
  /** 字段唯一标识 */
  key: string;
  /** 字段展示名称 */
  label: string;
  /** 字段值类型：单选枚举、文本或数值 */
  type: "select" | "text" | "number";
  /** 可选前导图标 */
  icon?: ReactNode;
  /** type="select" 时的可选项 */
  options?: FilterOption[];
  /** 允许的运算符，未传时按字段类型自动推导 */
  operators?: FilterOperator[];
  /** 文本/数值输入占位提示，未传时使用 labels.valuePlaceholder */
  placeholder?: string;
}

export interface FilterRule {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string;
}

export type FiltersSize = "default" | "sm";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface FiltersLabels {
  /** 添加筛选按钮 */
  add: string;
  /** 清空筛选按钮 */
  clear: string;
  /** 运算符「是」 */
  operatorIs: string;
  /** 运算符「不是」 */
  operatorIsNot: string;
  /** 运算符「包含」 */
  operatorContains: string;
  /** 运算符「大于」 */
  operatorGt: string;
  /** 运算符「小于」 */
  operatorLt: string;
  /** 运算符切换按钮的可访问名称 */
  operatorTrigger: (field: string, operator: string) => string;
  /** 值输入框的可访问名称 */
  editValue: (field: string) => string;
  /** 值输入框的默认占位提示 */
  valuePlaceholder: string;
  /** 枚举字段尚未选值时胶囊中的提示 */
  selectValue: string;
  /** 文本/数值字段尚未输入时胶囊中的提示 */
  inputValue: string;
  /** 移除按钮的可访问名称 */
  remove: (field: string) => string;
}

export interface FiltersProps extends Omit<ComponentProps<"div">, "children"> {
  /** 可筛选字段定义列表 */
  fields: FilterFieldConfig[];
  /** 受控筛选规则数组 */
  rules?: FilterRule[];
  /** 非受控初始筛选规则 */
  defaultRules?: FilterRule[];
  /** 规则变更回调 */
  onRulesChange?: (rules: FilterRule[]) => void;
  /** 胶囊尺寸规格 */
  size?: FiltersSize;
  /** 禁用全部添加、编辑、移除与清空操作 */
  disabled?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<FiltersLabels>;
}
const AfDisambiguationOption = ({
  reading,
  index,
  count,
  disabled,
  optionRef,
  onSelect,
}: {
  reading: AskFilterReading;
  index: number;
  count?: number;
  disabled: boolean;
  optionRef?: RefObject<HTMLButtonElement | null>;
  onSelect: () => void;
}) => (
  <button
    ref={optionRef}
    type="button"
    disabled={disabled}
    style={{ animationDelay: `${index * 55 + 100}ms` }}
    onClick={onSelect}
    className={AF_DISAMBIGUATION_OPTION_CLASS}
  >
    <span
      aria-hidden="true"
      className="inline-flex size-5 items-center justify-center rounded-full border border-solid border-border/80 bg-card font-mono text-[11px] text-muted-foreground"
    >
      {index + 1}
    </span>
    <span className="font-medium">{reading.label}</span>
    {count !== undefined && (
      <span className="font-mono text-[11.5px] tabular-nums text-muted-foreground">
        {formatAfCount(count)}
      </span>
    )}
  </button>
);

const AfDisambiguationBar = ({
  clause,
  optionCounts,
  disabled,
  readOnly,
  firstOptionRef,
  onSelect,
}: {
  clause: AskFilterClause | null;
  optionCounts: number[];
  disabled: boolean;
  readOnly: boolean;
  firstOptionRef: RefObject<HTMLButtonElement | null>;
  onSelect: (index: number) => void;
}) => {
  if (!clause || clause.readings.length === 0) return null;
  const heading = clause.question ?? `“${clause.phrase}”？`;

  return (
    <fieldset
      data-slot="ask-filter-disambiguation"
      className={cn("m-0 min-w-0", AF_DISAMBIGUATION_BAR_CLASS)}
    >
      <legend className="sr-only">{heading}</legend>
      <span aria-hidden="true" className="mr-1 font-sans text-[13px] font-medium text-warning">
        {heading}
      </span>
      {clause.readings.map((reading, index) => (
        <AfDisambiguationOption
          key={reading.id}
          reading={reading}
          index={index}
          count={optionCounts[index]}
          disabled={disabled || readOnly}
          optionRef={index === 0 ? firstOptionRef : undefined}
          onSelect={() => onSelect(index)}
        />
      ))}
    </fieldset>
  );
};
interface AfOpenMenuState {
  clauseId: string;
  anchor: HTMLElement | null;
}

const useAfDisambiguationKeys = (
  unsureClause: AskFilterClause | null,
  isInteractive: boolean,
  choose: (clauseId: string, readingIndex: number) => void,
) => {
  useEffect(() => {
    if (!unsureClause || !isInteractive) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const activeEl = document.activeElement;
      if (activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement) return;
      if (event.key < "1" || event.key > "9") return;
      const idx = Number(event.key) - 1;
      if (idx < unsureClause.readings.length) {
        event.preventDefault();
        choose(unsureClause.id, idx);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [choose, isInteractive, unsureClause]);
};

const useAfEscapeShortcut = ({
  openMenu,
  closeMenu,
  hasSubmitted,
  queryRef,
  rootRef,
  inputRef,
  clear,
}: {
  openMenu: AfOpenMenuState | null;
  closeMenu: () => void;
  hasSubmitted: boolean;
  queryRef: RefObject<string>;
  rootRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  clear: () => void;
}) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (openMenu) {
        event.preventDefault();
        closeMenu();
        return;
      }
      const activeEl = document.activeElement;
      const inRoot = Boolean(activeEl && rootRef.current?.contains(activeEl));
      if (inRoot && (queryRef.current || hasSubmitted)) {
        event.preventDefault();
        clear();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [clear, closeMenu, hasSubmitted, inputRef, openMenu, queryRef, rootRef]);
};

const formatAfError = (caught: unknown, fallback: string): string =>
  caught instanceof Error && caught.message ? caught.message : fallback;

interface AfSubmitHandlers {
  onQuerySync: (text: string) => void;
  onStart: () => void;
  onSuccess: (rawText: string, clauses: AskFilterClause[]) => void;
  onFailure: (message: string) => void;
  onFinish: () => void;
}

const runAfReadRequest = async ({
  read,
  rawText,
  targetText,
  controller,
  abortRef,
  errorFallback,
  handlers,
}: {
  read: AskFilterReader;
  rawText: string;
  targetText: string;
  controller: AbortController;
  abortRef: RefObject<AbortController | null>;
  errorFallback: string;
  handlers: AfSubmitHandlers;
}) => {
  try {
    const nextClauses = await read(targetText, controller.signal);
    if (!controller.signal.aborted) handlers.onSuccess(rawText, nextClauses);
  } catch (caught) {
    if (!controller.signal.aborted) handlers.onFailure(formatAfError(caught, errorFallback));
  } finally {
    if (abortRef.current === controller) {
      abortRef.current = null;
      handlers.onFinish();
    }
  }
};

const useAfSubmitAction = ({
  read,
  isInteractive,
  errorFallback,
  queryRef,
  abortRef,
  handlers,
}: {
  read?: AskFilterReader;
  isInteractive: boolean;
  errorFallback: string;
  queryRef: RefObject<string>;
  abortRef: RefObject<AbortController | null>;
  handlers: AfSubmitHandlers;
}) =>
  useCallback(
    async (overrideText?: string) => {
      if (!isInteractive || !read) return;
      const rawText = overrideText ?? queryRef.current;
      if (overrideText !== undefined) handlers.onQuerySync(overrideText);
      const targetText = rawText.trim();
      if (!targetText) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      handlers.onStart();
      await runAfReadRequest({
        read,
        rawText,
        targetText,
        controller,
        abortRef,
        errorFallback,
        handlers,
      });
    },
    [abortRef, errorFallback, handlers, isInteractive, queryRef, read],
  );
const useAfOutsideClose = (
  active: boolean,
  popoverRef: RefObject<HTMLDivElement | null>,
  anchorEl: HTMLElement | null,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!active) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target) || anchorEl?.contains(target)) return;
      onClose();
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [active, anchorEl, onClose, popoverRef]);
};

const AfReadingMenuItem = ({
  reading,
  selected,
  onSelect,
}: {
  reading: AskFilterReading;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={selected}
    onClick={onSelect}
    className={cn(AF_POPOVER_OPTION_CLASS, selected && "bg-accent/70 font-medium")}
  >
    <span className="inline-flex min-w-0 items-center gap-2">
      <Check
        className={cn(
          "size-3.5 shrink-0 text-trail-strong",
          selected ? "opacity-100" : "opacity-0",
        )}
        aria-hidden="true"
      />
      <span className="truncate">{reading.label}</span>
    </span>
    {reading.detail && (
      <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-muted-foreground">
        {reading.detail}
      </span>
    )}
  </button>
);

const AfReadingsPopover = ({
  clause,
  anchorEl,
  labels,
  onSelect,
  onClose,
}: {
  clause: AskFilterClause | null;
  anchorEl: HTMLElement | null;
  labels: AskFilterLabels;
  onSelect: (clauseId: string, readingIndex: number) => void;
  onClose: () => void;
}) => {
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const headingId = useId();
  const coords = useAfPopoverPosition(anchorEl, Boolean(clause && anchorEl));
  useAfOutsideClose(Boolean(clause), popoverRef, anchorEl, onClose);

  if (!clause || !coords || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={popoverRef}
      data-slot="ask-filter-popover"
      style={{ top: coords.top, left: coords.left, minWidth: coords.minWidth }}
      className={AF_POPOVER_SHELL_CLASS}
    >
      <div
        id={headingId}
        className="px-2.5 py-1.5 font-mono text-[10.5px] tracking-[0.06em] uppercase text-muted-foreground"
      >
        {labels.readingsHeading(clause.phrase)}
      </div>
      <div
        role="menu"
        aria-label={labels.readingsAriaLabel(clause.phrase)}
        className="flex flex-col gap-0.5"
      >
        {clause.readings.map((reading, index) => (
          <AfReadingMenuItem
            key={reading.id}
            reading={reading}
            selected={clause.selectedIndex === index}
            onSelect={() => onSelect(clause.id, index)}
          />
        ))}
      </div>
    </div>,
    document.body,
  );
};

const AfStatusCopy = ({
  error,
  reading,
  isDirty,
  hasSubmitted,
  hasTypingQuery,
  hasTabMatch,
  readbackText,
  labels,
}: {
  error: ReactNode;
  reading: boolean;
  isDirty: boolean;
  hasSubmitted: boolean;
  hasTypingQuery: boolean;
  hasTabMatch: boolean;
  readbackText: string;
  labels: AskFilterLabels;
}) => {
  if (error) {
    return (
      <p role="alert" className="m-0 font-medium text-destructive">
        {error}
      </p>
    );
  }
  if (reading) return <p className="m-0 text-muted-foreground">{labels.readingHint}</p>;
  if (isDirty) return <p className="m-0 text-muted-foreground">{labels.dirtyHint}</p>;
  if (hasSubmitted) {
    return (
      <p className="m-0 text-muted-foreground">
        <span>{labels.showingPrefix}</span>
        <span className="text-foreground">{readbackText || labels.showingEverything}</span>
      </p>
    );
  }
  if (hasTabMatch) return <p className="m-0 text-muted-foreground">{labels.tabHint}</p>;
  if (hasTypingQuery) return <p className="m-0 text-muted-foreground">{labels.enterHint}</p>;
  return <p className="m-0 text-muted-foreground">{labels.emptyHint}</p>;
};

interface AfFooterRowProps {
  error: ReactNode;
  reading: boolean;
  isDirty: boolean;
  hasSubmitted: boolean;
  hasTypingQuery: boolean;
  hasTabMatch: boolean;
  readbackText: string;
  canClear: boolean;
  disabled: boolean;
  readOnly: boolean;
  labels: AskFilterLabels;
  onClear: () => void;
}

const AfFooterRow = (props: AfFooterRowProps) => (
  <div
    data-slot="ask-filter-footer"
    className="flex min-h-11 items-center justify-between gap-3 text-[13px]"
  >
    <div className="min-w-0 flex-1">
      <AfStatusCopy
        error={props.error}
        reading={props.reading}
        isDirty={props.isDirty}
        hasSubmitted={props.hasSubmitted}
        hasTypingQuery={props.hasTypingQuery}
        hasTabMatch={props.hasTabMatch}
        readbackText={props.readbackText}
        labels={props.labels}
      />
    </div>
    {props.canClear && (
      <button
        type="button"
        data-slot="ask-filter-clear"
        disabled={props.disabled || props.readOnly}
        onClick={props.onClear}
        className={AF_CLEAR_BTN_CLASS}
      >
        {props.labels.clear}
      </button>
    )}
  </div>
);
const AfMirrorToken = ({
  segment,
  openClauseId,
  hoveredClauseId,
  onPhraseNode,
}: {
  segment: AfQuerySegment;
  openClauseId: string | null;
  hoveredClauseId: string | null;
  onPhraseNode: (clauseId: string, node: HTMLSpanElement | null) => void;
}) => {
  const clause = segment.clause;
  if (!clause) return <span>{segment.text}</span>;
  const unsure = isAfClauseUnsure(clause);
  const active = openClauseId === clause.id || hoveredClauseId === clause.id;
  const decorationStyle = unsure ? "decoration-dashed" : "decoration-dotted";
  const underlineColor = unsure
    ? "decoration-warning"
    : active
      ? "decoration-trail-strong"
      : "decoration-muted-foreground/75";
  return (
    <span
      ref={(node) => onPhraseNode(clause.id, node)}
      className={cn(
        "underline decoration-[1.5px] underline-offset-[6px] transition-[text-decoration-color] duration-(--ui-duration-fast)",
        decorationStyle,
        underlineColor,
      )}
    >
      {segment.text}
    </span>
  );
};

const AfMirrorOverlay = ({
  query,
  clauses,
  openClauseId,
  hoveredClauseId,
  scrollLeft,
  onPhraseNode,
}: {
  query: string;
  clauses: AskFilterClause[];
  openClauseId: string | null;
  hoveredClauseId: string | null;
  scrollLeft: number;
  onPhraseNode: (clauseId: string, node: HTMLSpanElement | null) => void;
}) => {
  const segments = buildAfQuerySegments(query, clauses);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center overflow-hidden font-sans text-[15px] leading-normal tracking-[-0.01em] whitespace-pre text-foreground sm:text-base"
    >
      <span
        className="inline-flex items-center"
        style={scrollLeft > 0 ? { transform: `translateX(-${scrollLeft}px)` } : undefined}
      >
        {segments.map((segment) => (
          <AfMirrorToken
            key={segment.key}
            segment={segment}
            openClauseId={openClauseId}
            hoveredClauseId={hoveredClauseId}
            onPhraseNode={onPhraseNode}
          />
        ))}
      </span>
    </div>
  );
};

const AfActionButton = ({
  reading,
  disabled,
  readOnly,
  hasQuery,
  labels,
  onSubmit,
  onStop,
}: {
  reading: boolean;
  disabled: boolean;
  readOnly: boolean;
  hasQuery: boolean;
  labels: AskFilterLabels;
  onSubmit: () => void;
  onStop: () => void;
}) =>
  reading ? (
    <button
      type="button"
      data-slot="ask-filter-stop"
      aria-label={labels.stop}
      onClick={onStop}
      className={AF_SUBMIT_BTN_CLASS}
    >
      <Square className="size-3 fill-current" aria-hidden="true" />
    </button>
  ) : (
    <button
      type="button"
      data-slot="ask-filter-submit"
      aria-label={labels.submit}
      disabled={disabled || readOnly || !hasQuery}
      onClick={onSubmit}
      className={AF_SUBMIT_BTN_CLASS}
    >
      <ArrowUp className="size-4" aria-hidden="true" />
    </button>
  );

interface AfInputPillProps {
  query: string;
  placeholder: string;
  clauses: AskFilterClause[];
  showThreads: boolean;
  openClauseId: string | null;
  hoveredClauseId: string | null;
  scrollLeft: number;
  reading: boolean;
  disabled: boolean;
  readOnly: boolean;
  tabMatch: string | null;
  labels: AskFilterLabels;
  onInputNode: (node: HTMLInputElement | null) => void;
  onPhraseNode: (clauseId: string, node: HTMLSpanElement | null) => void;
  onQueryChange: (next: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  onScrollLeftChange: (scrollLeft: number) => void;
}

type AfQueryInputProps = Pick<
  AfInputPillProps,
  | "onInputNode"
  | "query"
  | "placeholder"
  | "disabled"
  | "readOnly"
  | "showThreads"
  | "tabMatch"
  | "onQueryChange"
  | "onScrollLeftChange"
  | "onSubmit"
>;

const AfQueryInput = ({
  onInputNode,
  query,
  placeholder,
  disabled,
  readOnly,
  showThreads,
  tabMatch,
  onQueryChange,
  onScrollLeftChange,
  onSubmit,
}: AfQueryInputProps) => (
  <input
    ref={onInputNode}
    type="text"
    value={query}
    disabled={disabled}
    readOnly={readOnly}
    placeholder={placeholder}
    aria-label={placeholder}
    onChange={(event) => onQueryChange(event.target.value)}
    onScroll={(event) => onScrollLeftChange(event.currentTarget.scrollLeft)}
    onKeyDown={(event) => {
      if (event.key === "Tab" && tabMatch && !event.shiftKey) {
        event.preventDefault();
        onQueryChange(tabMatch);
        return;
      }
      if (event.key === "Enter" && !event.nativeEvent.isComposing) {
        event.preventDefault();
        onSubmit();
      }
    }}
    className={cn(
      AF_INPUT_TEXT_CLASS,
      showThreads ? "text-transparent caret-trail-strong" : "text-foreground caret-ring",
    )}
  />
);

const AfInputPill = (props: AfInputPillProps) => (
  <div
    data-slot="ask-filter-input-wrap"
    data-reading={props.reading || undefined}
    className={AF_INPUT_PILL_CLASS}
  >
    <div className="relative min-w-0 flex-1 overflow-hidden py-2">
      {props.showThreads && (
        <AfMirrorOverlay
          query={props.query}
          clauses={props.clauses}
          openClauseId={props.openClauseId}
          hoveredClauseId={props.hoveredClauseId}
          scrollLeft={props.scrollLeft}
          onPhraseNode={props.onPhraseNode}
        />
      )}
      <AfQueryInput {...props} />
    </div>
    <AfActionButton
      reading={props.reading}
      disabled={props.disabled}
      readOnly={props.readOnly}
      hasQuery={props.query.trim().length > 0}
      labels={props.labels}
      onSubmit={props.onSubmit}
      onStop={props.onStop}
    />
  </div>
);

const AfThreadStroke = ({ item, index }: { item: AfThreadPath; index: number }) => {
  const stroke =
    item.tone === "unsure"
      ? "var(--warning)"
      : item.tone === "active"
        ? "var(--trail-strong)"
        : "var(--muted-foreground)";
  const opacity = item.tone === "resolved" ? 0.42 : 0.92;
  const delayMs = index * 75;

  return (
    <g style={{ opacity, transition: "opacity 180ms ease" }}>
      <path
        d={item.d}
        pathLength={1}
        fill="none"
        stroke={stroke}
        strokeWidth="1"
        strokeLinecap="round"
        className="matt-af-thread"
        style={{ animationDelay: `${delayMs}ms`, transition: "stroke 180ms ease" }}
      />
      <circle
        cx={item.endX}
        cy={item.endY}
        r="2"
        fill={stroke}
        className="matt-af-dot"
        style={{ animationDelay: `${delayMs + 260}ms`, transition: "fill 180ms ease" }}
      />
    </g>
  );
};

const AfThreadsLayer = ({ paths, generation }: { paths: AfThreadPath[]; generation: number }) => {
  if (paths.length === 0) return null;
  return (
    <svg
      key={`threads-${generation}`}
      data-slot="ask-filter-threads"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {paths.map((item, index) => (
        <AfThreadStroke key={item.id} item={item} index={index} />
      ))}
    </svg>
  );
};
interface UseAskFilterRuntimeParams {
  read?: AskFilterReader;
  count?: (filters: AskFilterItem[]) => number;
  defaultQuery: string;
  defaultClauses: AskFilterClause[];
  disabled: boolean;
  readOnly: boolean;
  errorFallback: string;
  handleRef?: Ref<AskFilterHandle>;
  onFilters?: (filters: AskFilterItem[]) => void;
  onQueryChange?: (query: string) => void;
  onClausesChange?: (clauses: AskFilterClause[]) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  rootRef: RefObject<HTMLDivElement | null>;
  chipRefs: RefObject<Map<string, HTMLElement>>;
}

const useAfDerivedMetrics = (
  clauses: AskFilterClause[],
  hasSubmitted: boolean,
  count?: (filters: AskFilterItem[]) => number,
) => {
  const unsureClause = useMemo(
    () => clauses.find((clause) => isAfClauseUnsure(clause)) ?? null,
    [clauses],
  );
  const resolvedFilters = useMemo(() => extractAfResolvedFilters(clauses), [clauses]);
  const optionCounts = useMemo(
    () => (unsureClause && count ? computeAfOptionCounts(clauses, unsureClause, count) : []),
    [clauses, count, unsureClause],
  );
  const countRange = useMemo(() => computeAfCountRange(optionCounts), [optionCounts]);
  const exactCount = useMemo(
    () => (hasSubmitted && !unsureClause && count ? count(resolvedFilters) : null),
    [count, hasSubmitted, resolvedFilters, unsureClause],
  );
  return { unsureClause, resolvedFilters, optionCounts, countRange, exactCount };
};

const useAfStateStore = (defaultQuery: string, defaultClauses: AskFilterClause[]) => {
  const [query, setQuery] = useState(defaultQuery);
  const [parsedQuery, setParsedQuery] = useState(defaultClauses.length > 0 ? defaultQuery : "");
  const [clauses, setClauses] = useState<AskFilterClause[]>(defaultClauses);
  const [hasSubmitted, setHasSubmitted] = useState(defaultClauses.length > 0);
  const [reading, setReading] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<AfOpenMenuState | null>(null);
  const [hoveredClauseId, setHoveredClauseId] = useState<string | null>(null);
  const [parseGeneration, setParseGeneration] = useState(defaultClauses.length > 0 ? 1 : 0);

  return {
    query,
    setQuery,
    parsedQuery,
    setParsedQuery,
    clauses,
    setClauses,
    hasSubmitted,
    setHasSubmitted,
    reading,
    setReading,
    internalError,
    setInternalError,
    openMenu,
    setOpenMenu,
    hoveredClauseId,
    setHoveredClauseId,
    parseGeneration,
    setParseGeneration,
  };
};

type AfStateStore = ReturnType<typeof useAfStateStore>;

const useAfBasicMutations = (
  store: AfStateStore,
  abortRef: RefObject<AbortController | null>,
  callbacks: Pick<UseAskFilterRuntimeParams, "onClausesChange" | "onFilters" | "onQueryChange">,
) => {
  const { onClausesChange, onFilters, onQueryChange } = callbacks;
  const commitClauses = useCallback(
    (next: AskFilterClause[]) => {
      store.setClauses(next);
      onClausesChange?.(next);
      onFilters?.(extractAfResolvedFilters(next));
    },
    [onClausesChange, onFilters, store],
  );
  const stopReading = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    store.setReading(false);
  }, [abortRef, store]);
  const updateQuery = useCallback(
    (next: string) => {
      store.setQuery(next);
      store.setInternalError(null);
      onQueryChange?.(next);
    },
    [onQueryChange, store],
  );
  return { commitClauses, stopReading, updateQuery };
};

const useAfClauseActions = (
  store: AfStateStore,
  isInteractive: boolean,
  abortRef: RefObject<AbortController | null>,
  params: Pick<UseAskFilterRuntimeParams, "onClausesChange" | "onFilters" | "onQueryChange">,
) => {
  const base = useAfBasicMutations(store, abortRef, params);
  const { onClausesChange, onFilters, onQueryChange } = params;
  const choose = useCallback(
    (clauseId: string, readingIndex: number) => {
      if (!isInteractive) return;
      store.setClauses((prev) => {
        const next = prev.map((item) =>
          item.id === clauseId && readingIndex >= 0 && readingIndex < item.readings.length
            ? { ...item, selectedIndex: readingIndex }
            : item,
        );
        onClausesChange?.(next);
        onFilters?.(extractAfResolvedFilters(next));
        return next;
      });
      store.setOpenMenu(null);
    },
    [isInteractive, onClausesChange, onFilters, store],
  );
  const clear = useCallback(() => {
    if (!isInteractive) return;
    base.stopReading();
    store.setQuery("");
    store.setParsedQuery("");
    store.setHasSubmitted(false);
    store.setInternalError(null);
    store.setOpenMenu(null);
    store.setHoveredClauseId(null);
    onQueryChange?.("");
    base.commitClauses([]);
  }, [base, isInteractive, onQueryChange, store]);

  return { ...base, choose, clear };
};

const useAfSubmitHandlers = (
  store: AfStateStore,
  commitClauses: (next: AskFilterClause[]) => void,
  onQueryChange?: (query: string) => void,
) =>
  useMemo(
    () => ({
      onQuerySync: (text: string) => {
        store.setQuery(text);
        onQueryChange?.(text);
      },
      onStart: () => {
        store.setReading(true);
        store.setInternalError(null);
        store.setOpenMenu(null);
      },
      onSuccess: (rawText: string, nextClauses: AskFilterClause[]) => {
        store.setParsedQuery(rawText);
        store.setHasSubmitted(true);
        store.setParseGeneration((prev) => prev + 1);
        commitClauses(nextClauses);
      },
      onFailure: (message: string) => store.setInternalError(message),
      onFinish: () => store.setReading(false),
    }),
    [commitClauses, onQueryChange, store],
  );

interface AfControlsInput {
  store: AfStateStore;
  actions: ReturnType<typeof useAfClauseActions>;
  metrics: ReturnType<typeof useAfDerivedMetrics>;
  isInteractive: boolean;
  params: UseAskFilterRuntimeParams;
  queryRef: RefObject<string>;
  submit: (overrideText?: string) => Promise<void>;
}

const useAfImperativeControls = ({
  store,
  actions,
  metrics,
  isInteractive,
  params,
  queryRef,
  submit,
}: AfControlsInput) => {
  const closeMenu = useCallback(() => store.setOpenMenu(null), [store]);
  const answer = useCallback(
    (index: number) => {
      if (metrics.unsureClause) actions.choose(metrics.unsureClause.id, index);
    },
    [actions, metrics.unsureClause],
  );
  const open = useCallback(
    (clauseId: string) => {
      if (!isInteractive) return;
      const anchor = params.chipRefs.current.get(clauseId) ?? null;
      store.setOpenMenu({ clauseId, anchor });
    },
    [isInteractive, params.chipRefs, store],
  );
  useImperativeHandle(
    params.handleRef,
    () => ({
      type: actions.updateQuery,
      submit,
      answer,
      open,
      choose: actions.choose,
      clear: actions.clear,
    }),
    [actions, answer, open, submit],
  );
  useAfDisambiguationKeys(metrics.unsureClause, isInteractive, actions.choose);
  useAfEscapeShortcut({
    openMenu: store.openMenu,
    closeMenu,
    hasSubmitted: store.hasSubmitted,
    queryRef,
    rootRef: params.rootRef,
    inputRef: params.inputRef,
    clear: actions.clear,
  });
  return { closeMenu, answer };
};

const useAskFilterRuntime = (params: UseAskFilterRuntimeParams) => {
  const store = useAfStateStore(params.defaultQuery, params.defaultClauses);
  const abortRef = useRef<AbortController | null>(null);
  const queryRef = useRef(store.query);
  useEffect(() => {
    queryRef.current = store.query;
  }, [store.query]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const isInteractive = !params.disabled && !params.readOnly;
  const actions = useAfClauseActions(store, isInteractive, abortRef, params);
  const handlers = useAfSubmitHandlers(store, actions.commitClauses, params.onQueryChange);
  const submit = useAfSubmitAction({
    read: params.read,
    isInteractive,
    errorFallback: params.errorFallback,
    queryRef,
    abortRef,
    handlers,
  });
  const metrics = useAfDerivedMetrics(store.clauses, store.hasSubmitted, params.count);
  const controls = useAfImperativeControls({
    store,
    actions,
    metrics,
    isInteractive,
    params,
    queryRef,
    submit,
  });

  const isDirty = store.hasSubmitted && store.query !== store.parsedQuery;
  return {
    ...metrics,
    ...actions,
    ...controls,
    query: store.query,
    clauses: store.clauses,
    hasSubmitted: store.hasSubmitted,
    reading: store.reading,
    internalError: store.internalError,
    openMenu: store.openMenu,
    setOpenMenu: store.setOpenMenu,
    hoveredClauseId: store.hoveredClauseId,
    setHoveredClauseId: store.setHoveredClauseId,
    parseGeneration: store.parseGeneration,
    isDirty,
    showThreads: !isDirty && store.clauses.length > 0,
    submit,
  };
};
interface AfThreadPath {
  id: string;
  d: string;
  endX: number;
  endY: number;
  tone: "unsure" | "active" | "resolved";
}

interface AfPopoverCoords {
  top: number;
  left: number;
  minWidth: number;
}

const buildAfThreadPath = ({
  clause,
  phraseEl,
  chipEl,
  stageRect,
  openClauseId,
  hoveredClauseId,
}: {
  clause: AskFilterClause;
  phraseEl: HTMLSpanElement;
  chipEl: HTMLElement;
  stageRect: DOMRect;
  openClauseId: string | null;
  hoveredClauseId: string | null;
}): AfThreadPath | null => {
  const phraseRect = phraseEl.getBoundingClientRect();
  const chipRect = chipEl.getBoundingClientRect();
  if (phraseRect.width === 0 || chipRect.width === 0) return null;

  const x1 = phraseRect.left + phraseRect.width / 2 - stageRect.left;
  const y1 = phraseRect.bottom + 3 - stageRect.top;
  const x2 = chipRect.left + chipRect.width / 2 - stageRect.left;
  const y2 = chipRect.top - 3 - stageRect.top;
  const dy = Math.max(18, y2 - y1);

  const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy * 0.56).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy * 0.44).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  const tone = isAfClauseUnsure(clause)
    ? "unsure"
    : openClauseId === clause.id || hoveredClauseId === clause.id
      ? "active"
      : "resolved";

  return { id: clause.id, d, endX: x2, endY: y2, tone };
};

const measureAfStageThreads = ({
  stage,
  phraseMap,
  chipMap,
  clauses,
  openClauseId,
  hoveredClauseId,
}: {
  stage: HTMLDivElement;
  phraseMap: Map<string, HTMLSpanElement>;
  chipMap: Map<string, HTMLElement>;
  clauses: AskFilterClause[];
  openClauseId: string | null;
  hoveredClauseId: string | null;
}): AfThreadPath[] | null => {
  const stageRect = stage.getBoundingClientRect();
  if (stageRect.width === 0 || stageRect.height === 0) return null;

  const next: AfThreadPath[] = [];
  for (const clause of clauses) {
    const phraseEl = phraseMap.get(clause.id);
    const chipEl = chipMap.get(clause.id);
    if (!phraseEl || !chipEl) continue;
    const item = buildAfThreadPath({
      clause,
      phraseEl,
      chipEl,
      stageRect,
      openClauseId,
      hoveredClauseId,
    });
    if (item) next.push(item);
  }
  return next;
};

const useAfStageObserver = (stageRef: RefObject<HTMLDivElement | null>, measure: () => void) => {
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [measure]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, stageRef]);
};

const useAskFilterThreads = ({
  stageRef,
  phraseRefs,
  chipRefs,
  clauses,
  showThreads,
  openClauseId,
  hoveredClauseId,
  scrollLeft,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
  phraseRefs: RefObject<Map<string, HTMLSpanElement>>;
  chipRefs: RefObject<Map<string, HTMLElement>>;
  clauses: AskFilterClause[];
  showThreads: boolean;
  openClauseId: string | null;
  hoveredClauseId: string | null;
  scrollLeft: number;
}): AfThreadPath[] => {
  const [paths, setPaths] = useState<AfThreadPath[]>([]);

  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || !showThreads || clauses.length === 0 || scrollLeft < 0) return;
    const next = measureAfStageThreads({
      stage,
      phraseMap: phraseRefs.current,
      chipMap: chipRefs.current,
      clauses,
      openClauseId,
      hoveredClauseId,
    });
    if (next) setPaths(next);
  }, [
    chipRefs,
    clauses,
    hoveredClauseId,
    openClauseId,
    phraseRefs,
    scrollLeft,
    showThreads,
    stageRef,
  ]);

  useAfStageObserver(stageRef, measure);
  return showThreads ? paths : [];
};

const computePopoverCoords = (anchorEl: HTMLElement): AfPopoverCoords => {
  const rect = anchorEl.getBoundingClientRect();
  const estimatedHeight = 200;
  const gap = 8;
  const minWidth = Math.max(236, Math.round(rect.width));
  const openAbove =
    rect.bottom + gap + estimatedHeight > window.innerHeight - 12 &&
    rect.top - gap - estimatedHeight > 12;

  const top = openAbove
    ? Math.max(12, rect.top - gap - estimatedHeight)
    : Math.min(window.innerHeight - 60, rect.bottom + gap);
  const maxLeft = Math.max(12, window.innerWidth - minWidth - 12);
  const left = Math.min(Math.max(12, rect.left), maxLeft);
  return { top, left, minWidth };
};

const useAfPopoverPosition = (
  anchorEl: HTMLElement | null,
  isOpen: boolean,
): AfPopoverCoords | null => {
  const [coords, setCoords] = useState<AfPopoverCoords | null>(null);

  useLayoutEffect(() => {
    if (!isOpen || !anchorEl) return;
    const update = () => setCoords(computePopoverCoords(anchorEl));
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [anchorEl, isOpen]);

  return isOpen && anchorEl ? coords : null;
};
const AF_DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const AfRollDigit = ({ digit }: { digit: number }) => (
  <span className="relative inline-block h-[1.25em] overflow-hidden align-bottom">
    <span
      className="flex flex-col leading-[1.25em] transition-transform duration-(--ui-duration-slow) ease-(--ui-ease-out) motion-reduce:transition-none"
      style={{ transform: `translateY(-${digit * 10}%)` }}
    >
      {AF_DIGITS.map((item) => (
        <span key={item} className="block h-[1.25em]">
          {item}
        </span>
      ))}
    </span>
  </span>
);

const AfRollNumber = ({ value }: { value: number }) => {
  const formatted = formatAfCount(value);
  return (
    <span className="inline-flex items-baseline tabular-nums">
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {formatted.split("").map((char, index) => {
          const digit = Number(char);
          return !Number.isInteger(digit) || char === "," ? (
            <span key={`sep-${index}`}>{char}</span>
          ) : (
            <AfRollDigit key={`digit-${index}`} digit={digit} />
          );
        })}
      </span>
    </span>
  );
};

const AfCountSummary = ({
  totalFormatted,
  unit,
  reading,
  countRange,
  exactCount,
  labels,
}: {
  totalFormatted: string;
  unit: string;
  reading: boolean;
  countRange: { min: number; max: number } | null;
  exactCount: number | null;
  labels: AskFilterLabels;
}) => {
  if (reading) {
    return (
      <span className="inline-flex items-center gap-1.5 text-trail-strong">
        <span
          aria-hidden="true"
          className="size-1.5 animate-pulse rounded-full bg-trail-strong motion-reduce:animate-none"
        />
        {labels.reading}
      </span>
    );
  }
  if (countRange) {
    const rangeText =
      countRange.min === countRange.max
        ? `${formatAfCount(countRange.min)} ${labels.ofTotal(totalFormatted)}`
        : `${formatAfCount(countRange.min)} – ${formatAfCount(countRange.max)} ${labels.ofTotal(totalFormatted)}`;
    return <span className="text-warning">{rangeText}</span>;
  }
  if (exactCount !== null) {
    return (
      <span className="inline-flex items-baseline gap-1 text-foreground">
        <AfRollNumber value={exactCount} />
        <span className="text-muted-foreground">{labels.ofTotal(totalFormatted)}</span>
      </span>
    );
  }
  return (
    <span>
      {totalFormatted} {unit}
    </span>
  );
};

const AfMetaBar = ({
  label,
  total,
  unit,
  reading,
  countRange,
  exactCount,
  labels,
}: {
  label?: string;
  total: number;
  unit: string;
  reading: boolean;
  countRange: { min: number; max: number } | null;
  exactCount: number | null;
  labels: AskFilterLabels;
}) => (
  <div data-slot="ask-filter-meta" className={AF_META_BAR_CLASS}>
    <span className="min-w-0 truncate text-muted-foreground">{label ?? ""}</span>
    <span
      data-slot="ask-filter-count"
      aria-live="polite"
      className="inline-flex shrink-0 items-center gap-1.5 tabular-nums text-muted-foreground"
    >
      <AfCountSummary
        totalFormatted={formatAfCount(total)}
        unit={unit}
        reading={reading}
        countRange={countRange}
        exactCount={exactCount}
        labels={labels}
      />
    </span>
  </div>
);
export const DEFAULT_ASK_FILTER_LABELS: AskFilterLabels = {
  placeholder: "输入你想查看的条件",
  submit: "开始筛选",
  stop: "停止解析",
  reading: "解析中",
  readingHint: "正在理解你的筛选条件…",
  tabHint: "按 Tab 补全，按 Enter 解析",
  enterHint: "按 Enter 解析",
  tryPrefix: "试试",
  clear: "清空",
  emptyHint: "直接用自然语言描述筛选条件，组件会逐段拆解并在存在歧义时给出计数选项。",
  dirtyHint: "按 Enter 重新解析",
  showingPrefix: "当前显示 ",
  showingEverything: "全部记录",
  ofTotal: (totalText) => `/ ${totalText}`,
  readingsHeading: (phrase) => `“${phrase}”可理解为`,
  readingsAriaLabel: (phrase) => `选择“${phrase}”的筛选含义`,
  errorFallback: "解析筛选条件失败，请重试",
};

interface AfQuerySegment {
  key: string;
  text: string;
  clause?: AskFilterClause;
}

interface AfClauseSpan {
  start: number;
  end: number;
  clause: AskFilterClause;
}

const isAfClauseUnsure = (clause: AskFilterClause): boolean => {
  if (clause.readings.length === 0) return false;
  if (clause.selectedIndex === undefined) {
    return clause.readings.length > 1 || Boolean(clause.question);
  }
  return clause.selectedIndex < 0 || clause.selectedIndex >= clause.readings.length;
};

const getAfSelectedReading = (clause: AskFilterClause): AskFilterReading | undefined => {
  if (clause.readings.length === 0) return undefined;
  if (clause.selectedIndex === undefined) {
    return clause.readings.length === 1 && !clause.question ? clause.readings[0] : undefined;
  }
  return clause.readings[clause.selectedIndex];
};

const extractAfResolvedFilters = (clauses: AskFilterClause[]): AskFilterItem[] => {
  const result: AskFilterItem[] = [];
  for (const clause of clauses) {
    const reading = getAfSelectedReading(clause);
    if (reading) result.push(reading.filter);
  }
  return result;
};

const computeAfOptionCounts = (
  clauses: AskFilterClause[],
  unsureClause: AskFilterClause,
  countFn: (filters: AskFilterItem[]) => number,
): number[] => {
  const baseFilters = clauses
    .filter((item) => item.id !== unsureClause.id)
    .map((item) => getAfSelectedReading(item)?.filter)
    .filter((item): item is AskFilterItem => item !== undefined);

  return unsureClause.readings.map((reading) => countFn([...baseFilters, reading.filter]));
};

const computeAfCountRange = (optionCounts: number[]): { min: number; max: number } | null => {
  const first = optionCounts[0];
  if (first === undefined) return null;
  let min = first;
  let max = first;
  for (let i = 1; i < optionCounts.length; i += 1) {
    const current = optionCounts[i];
    if (current === undefined) continue;
    if (current < min) min = current;
    if (current > max) max = current;
  }
  return { min, max };
};

const hasExplicitSpan = (clause: AskFilterClause, queryLength: number): boolean =>
  typeof clause.start === "number" &&
  typeof clause.end === "number" &&
  clause.start >= 0 &&
  clause.end > clause.start &&
  clause.end <= queryLength;

const locateAfClauseSpan = (
  lowerQuery: string,
  clause: AskFilterClause,
  searchFrom: number,
): AfClauseSpan | null => {
  if (hasExplicitSpan(clause, lowerQuery.length)) {
    return { start: clause.start as number, end: clause.end as number, clause };
  }
  const phrase = clause.phrase.trim();
  if (!phrase) return null;
  const lowerPhrase = phrase.toLowerCase();
  const fromCursor = lowerQuery.indexOf(lowerPhrase, searchFrom);
  const index = fromCursor !== -1 ? fromCursor : lowerQuery.indexOf(lowerPhrase);
  if (index === -1) return null;
  return { start: index, end: index + phrase.length, clause };
};

const collectAfSpans = (query: string, clauses: AskFilterClause[]): AfClauseSpan[] => {
  const lowerQuery = query.toLowerCase();
  const located: AfClauseSpan[] = [];
  let searchFrom = 0;

  for (const clause of clauses) {
    const span = locateAfClauseSpan(lowerQuery, clause, searchFrom);
    if (!span) continue;
    located.push(span);
    searchFrom = span.end;
  }
  located.sort((a, b) => a.start - b.start);
  return located;
};

const buildAfQuerySegments = (query: string, clauses: AskFilterClause[]): AfQuerySegment[] => {
  if (!query) return [];
  if (clauses.length === 0) return [{ key: "plain-0", text: query }];

  const segments: AfQuerySegment[] = [];
  let cursor = 0;
  for (const span of collectAfSpans(query, clauses)) {
    if (span.start < cursor) continue;
    if (span.start > cursor) {
      segments.push({ key: `text-${cursor}`, text: query.slice(cursor, span.start) });
    }
    segments.push({
      key: `clause-${span.clause.id}`,
      text: query.slice(span.start, span.end),
      clause: span.clause,
    });
    cursor = span.end;
  }
  if (cursor < query.length) {
    segments.push({ key: `text-${cursor}`, text: query.slice(cursor) });
  }
  return segments;
};

const formatAfCount = (value: number): string => {
  if (!Number.isFinite(value)) return "0";
  return Math.max(0, Math.round(value)).toLocaleString("en-US");
};

const defaultAfReadback = (filters: AskFilterItem[]): string =>
  filters.map((item) => item.value).join(" · ");

const findAfTabMatch = (query: string, suggestions: string[], active: boolean): string | null => {
  if (!active) return null;
  const trimmed = query.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  return (
    suggestions.find(
      (item) => item.toLowerCase().startsWith(lower) && item.toLowerCase() !== lower,
    ) ?? null
  );
};

const pickAfDivProps = (props: AskFilterProps) => {
  const {
    data: _d,
    label: _l,
    placeholder: _p,
    read: _r,
    count: _c,
    total: _t,
    unit: _u,
    readback: _rb,
    suggestions: _s,
    defaultQuery: _dq,
    defaultClauses: _dc,
    disabled: _dis,
    readOnly: _ro,
    error: _e,
    labels: _lb,
    handleRef: _h,
    onFilters: _of,
    onQueryChange: _oq,
    onClausesChange: _oc,
    children: _ch,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
const AF_SKELETON_WIDTHS = [96, 124, 104, 118];

const resolveAfChipTone = (unsure: boolean, isOpen: boolean) => {
  if (unsure) {
    return { chipStyle: AF_CHIP_UNSURE_CLASS, fieldColor: "text-warning", state: "unsure" };
  }
  if (isOpen) {
    return { chipStyle: AF_CHIP_ACTIVE_CLASS, fieldColor: "text-trail-strong", state: "open" };
  }
  return {
    chipStyle: AF_CHIP_RESOLVED_CLASS,
    fieldColor: "text-muted-foreground",
    state: "resolved",
  };
};

const getAfChipValueText = (clause: AskFilterClause, unsure: boolean): string => {
  if (unsure) return clause.unsureLabel ?? `${clause.phrase}?`;
  return getAfSelectedReading(clause)?.label ?? clause.phrase;
};

const AfInteractiveChip = ({
  clause,
  valueText,
  unsure,
  isOpen,
  disabled,
  delayMs,
  onChipNode,
  onChipClick,
  onHoverChange,
}: {
  clause: AskFilterClause;
  valueText: string;
  unsure: boolean;
  isOpen: boolean;
  disabled: boolean;
  delayMs: number;
  onChipNode: (clauseId: string, node: HTMLElement | null) => void;
  onChipClick: (clause: AskFilterClause, anchor: HTMLElement) => void;
  onHoverChange: (clauseId: string | null) => void;
}) => {
  const tone = resolveAfChipTone(unsure, isOpen);
  const hasMenu = !(unsure && clause.question);
  return (
    <button
      type="button"
      data-slot="ask-filter-chip"
      data-state={tone.state}
      disabled={disabled}
      aria-haspopup={hasMenu ? "menu" : undefined}
      aria-expanded={hasMenu ? isOpen : undefined}
      ref={(node) => onChipNode(clause.id, node)}
      style={{ animationDelay: `${delayMs}ms` }}
      onClick={(event) => onChipClick(clause, event.currentTarget)}
      onMouseEnter={() => onHoverChange(clause.id)}
      onMouseLeave={() => onHoverChange(null)}
      className={cn(AF_CHIP_BASE_CLASS, tone.chipStyle)}
    >
      <span className={cn("font-mono text-[10.5px]", tone.fieldColor)}>{clause.field}</span>
      <span className="font-medium">{valueText}</span>
      <ChevronDown
        className={cn(
          "size-3 shrink-0 transition-transform duration-(--ui-duration-fast)",
          isOpen && "rotate-180",
        )}
        aria-hidden="true"
      />
    </button>
  );
};

interface AfChipItemProps {
  clause: AskFilterClause;
  index: number;
  isOpen: boolean;
  disabled: boolean;
  readOnly: boolean;
  onChipNode: (clauseId: string, node: HTMLElement | null) => void;
  onChipClick: (clause: AskFilterClause, anchor: HTMLElement) => void;
  onHoverChange: (clauseId: string | null) => void;
}

const AfChipItem = ({
  clause,
  index,
  isOpen,
  disabled,
  readOnly,
  onChipNode,
  onChipClick,
  onHoverChange,
}: AfChipItemProps) => {
  const unsure = isAfClauseUnsure(clause);
  const valueText = getAfChipValueText(clause, unsure);
  const delayMs = index * 70 + 80;
  if (clause.readings.length <= 1 && !unsure) {
    return (
      <span
        data-slot="ask-filter-chip"
        ref={(node) => onChipNode(clause.id, node)}
        style={{ animationDelay: `${delayMs}ms` }}
        onMouseEnter={() => onHoverChange(clause.id)}
        onMouseLeave={() => onHoverChange(null)}
        className={cn(AF_CHIP_BASE_CLASS, AF_CHIP_STATIC_CLASS)}
      >
        <span className="font-mono text-[10.5px] text-muted-foreground">{clause.field}</span>
        <span className="font-medium">{valueText}</span>
      </span>
    );
  }
  return (
    <AfInteractiveChip
      clause={clause}
      valueText={valueText}
      unsure={unsure}
      isOpen={isOpen}
      disabled={disabled || readOnly}
      delayMs={delayMs}
      onChipNode={onChipNode}
      onChipClick={onChipClick}
      onHoverChange={onHoverChange}
    />
  );
};

const AfSuggestionButton = ({
  suggestion,
  query,
  disabled,
  onSelect,
}: {
  suggestion: string;
  query: string;
  disabled: boolean;
  onSelect: () => void;
}) => {
  const trimmed = query.trim();
  const isPrefix = trimmed.length > 0 && suggestion.toLowerCase().startsWith(trimmed.toLowerCase());
  const dim = trimmed.length > 0 && !isPrefix;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={cn(AF_SUGGESTION_BTN_CLASS, dim && "opacity-35")}
    >
      {isPrefix ? (
        <>
          <span className="font-medium text-foreground">{suggestion.slice(0, trimmed.length)}</span>
          <span className="text-muted-foreground">{suggestion.slice(trimmed.length)}</span>
        </>
      ) : (
        suggestion
      )}
    </button>
  );
};

const AfSkeletonRow = () => (
  <div
    data-slot="ask-filter-skeletons"
    aria-hidden="true"
    className="mt-7 flex min-h-7 flex-wrap items-center gap-1.5"
  >
    {AF_SKELETON_WIDTHS.map((width, index) => (
      <span
        key={width}
        className="matt-af-skel inline-block h-7 rounded-lg bg-muted"
        style={{ width: `${width}px`, animationDelay: `${index * 90}ms` }}
      />
    ))}
  </div>
);

const AfSuggestionsRow = ({
  query,
  suggestions,
  tryPrefix,
  disabled,
  onSelect,
}: {
  query: string;
  suggestions: string[];
  tryPrefix: string;
  disabled: boolean;
  onSelect: (suggestion: string) => void;
}) => (
  <div
    data-slot="ask-filter-suggestions"
    className="mt-7 flex min-h-7 flex-wrap items-center gap-1.5"
  >
    <span className="mr-1 font-mono text-[10.5px] tracking-[0.06em] uppercase text-muted-foreground">
      {tryPrefix}
    </span>
    {suggestions.map((suggestion) => (
      <AfSuggestionButton
        key={suggestion}
        suggestion={suggestion}
        query={query}
        disabled={disabled}
        onSelect={() => onSelect(suggestion)}
      />
    ))}
  </div>
);

interface AfChipsRowProps {
  query: string;
  clauses: AskFilterClause[];
  generation: number;
  reading: boolean;
  suggestions: string[];
  hasSubmitted: boolean;
  openClauseId: string | null;
  disabled: boolean;
  readOnly: boolean;
  labels: AskFilterLabels;
  onChipNode: (clauseId: string, node: HTMLElement | null) => void;
  onSuggestionSelect: (suggestion: string) => void;
  onChipClick: (clause: AskFilterClause, anchor: HTMLElement) => void;
  onHoverChange: (clauseId: string | null) => void;
}

const AfChipsRow = (props: AfChipsRowProps) => {
  if (props.reading) return <AfSkeletonRow />;
  if (props.clauses.length === 0) {
    if (props.hasSubmitted || props.suggestions.length === 0) {
      return <div className="mt-7 min-h-7" />;
    }
    return (
      <AfSuggestionsRow
        query={props.query}
        suggestions={props.suggestions}
        tryPrefix={props.labels.tryPrefix}
        disabled={props.disabled || props.readOnly}
        onSelect={props.onSuggestionSelect}
      />
    );
  }
  return (
    <div
      key={`chips-${props.generation}`}
      data-slot="ask-filter-chips"
      className="mt-7 flex min-h-7 flex-wrap items-center gap-1.5"
    >
      {props.clauses.map((clause, index) => (
        <AfChipItem
          key={clause.id}
          clause={clause}
          index={index}
          isOpen={props.openClauseId === clause.id}
          disabled={props.disabled}
          readOnly={props.readOnly}
          onChipNode={props.onChipNode}
          onChipClick={props.onChipClick}
          onHoverChange={props.onHoverChange}
        />
      ))}
    </div>
  );
};
const resolveAfSource = (props: AskFilterProps, source?: AskFilterData) => {
  const base: Partial<AskFilterData> = source ?? {};
  return {
    read: props.read ?? base.read,
    count: props.count ?? base.count,
    readback: props.readback ?? base.readback ?? defaultAfReadback,
    suggestions: props.suggestions ?? base.suggestions ?? [],
  };
};

const resolveAfMeta = (props: AskFilterProps, source?: AskFilterData) => {
  const labels = { ...DEFAULT_ASK_FILTER_LABELS, ...props.labels };
  const base: Partial<AskFilterData> = source ?? {};
  return {
    labels,
    label: props.label ?? base.label,
    total: props.total ?? base.total ?? 0,
    unit: props.unit ?? base.unit ?? "条结果",
    placeholder: props.placeholder ?? labels.placeholder,
  };
};

const useAfDomRefs = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const firstOptionRef = useRef<HTMLButtonElement | null>(null);
  const phraseRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const chipRefs = useRef<Map<string, HTMLElement>>(new Map());

  const onRootNode = useCallback((node: HTMLDivElement | null) => {
    rootRef.current = node;
  }, []);
  const onStageNode = useCallback((node: HTMLDivElement | null) => {
    stageRef.current = node;
  }, []);
  const onInputNode = useCallback((node: HTMLInputElement | null) => {
    inputRef.current = node;
  }, []);
  const onPhraseNode = useCallback((id: string, node: HTMLSpanElement | null) => {
    if (node) phraseRefs.current.set(id, node);
    else phraseRefs.current.delete(id);
  }, []);
  const onChipNode = useCallback((id: string, node: HTMLElement | null) => {
    if (node) chipRefs.current.set(id, node);
    else chipRefs.current.delete(id);
  }, []);

  return {
    rootRef,
    stageRef,
    inputRef,
    firstOptionRef,
    phraseRefs,
    chipRefs,
    onRootNode,
    onStageNode,
    onInputNode,
    onPhraseNode,
    onChipNode,
  };
};

const useAfRuntimeSetup = (
  allProps: AskFilterProps,
  meta: ReturnType<typeof resolveAfMeta>,
  source: ReturnType<typeof resolveAfSource>,
  dom: ReturnType<typeof useAfDomRefs>,
) =>
  useAskFilterRuntime({
    read: source.read,
    count: source.count,
    defaultQuery: allProps.defaultQuery ?? "",
    defaultClauses: allProps.defaultClauses ?? [],
    disabled: allProps.disabled ?? false,
    readOnly: allProps.readOnly ?? false,
    errorFallback: meta.labels.errorFallback,
    handleRef: allProps.handleRef,
    onFilters: allProps.onFilters,
    onQueryChange: allProps.onQueryChange,
    onClausesChange: allProps.onClausesChange,
    inputRef: dom.inputRef,
    rootRef: dom.rootRef,
    chipRefs: dom.chipRefs,
  });

const useAfChipClick = (
  firstOptionRef: ReturnType<typeof useAfDomRefs>["firstOptionRef"],
  setOpenMenu: ReturnType<typeof useAskFilterRuntime>["setOpenMenu"],
) =>
  useCallback(
    (clause: AskFilterClause, anchor: HTMLElement) => {
      if (isAfClauseUnsure(clause) && clause.question) {
        firstOptionRef.current?.focus();
        return;
      }
      setOpenMenu((prev) =>
        prev?.clauseId === clause.id ? null : { clauseId: clause.id, anchor },
      );
    },
    [firstOptionRef, setOpenMenu],
  );

const useAskFilterController = (allProps: AskFilterProps) => {
  const meta = resolveAfMeta(allProps, allProps.data);
  const source = resolveAfSource(allProps, allProps.data);
  const dom = useAfDomRefs();
  const [scrollLeft, setScrollLeft] = useState(0);
  const runtime = useAfRuntimeSetup(allProps, meta, source, dom);
  const openClauseId = runtime.openMenu?.clauseId ?? null;

  const threadPaths = useAskFilterThreads({
    stageRef: dom.stageRef,
    phraseRefs: dom.phraseRefs,
    chipRefs: dom.chipRefs,
    clauses: runtime.clauses,
    showThreads: runtime.showThreads,
    openClauseId,
    hoveredClauseId: runtime.hoveredClauseId,
    scrollLeft,
  });
  const openClause = useMemo(
    () => runtime.clauses.find((clause) => clause.id === openClauseId) ?? null,
    [openClauseId, runtime.clauses],
  );
  const tabMatch = findAfTabMatch(
    runtime.query,
    source.suggestions,
    !runtime.hasSubmitted && !runtime.reading,
  );
  const handleChipClick = useAfChipClick(dom.firstOptionRef, runtime.setOpenMenu);

  return {
    meta,
    source,
    dom,
    runtime,
    openClauseId,
    openClause,
    tabMatch,
    threadPaths,
    scrollLeft,
    setScrollLeft,
    handleChipClick,
  };
};

type AfController = ReturnType<typeof useAskFilterController>;

interface AfPanelProps {
  ctrl: AfController;
  disabled: boolean;
  readOnly: boolean;
}

const AfInteractiveStage = ({ ctrl, disabled, readOnly }: AfPanelProps) => {
  const { onStageNode, onInputNode, onPhraseNode, onChipNode } = ctrl.dom;
  return (
    <div ref={onStageNode} className="relative">
      <AfInputPill
        query={ctrl.runtime.query}
        placeholder={ctrl.meta.placeholder}
        clauses={ctrl.runtime.clauses}
        showThreads={ctrl.runtime.showThreads}
        openClauseId={ctrl.openClauseId}
        hoveredClauseId={ctrl.runtime.hoveredClauseId}
        scrollLeft={ctrl.scrollLeft}
        reading={ctrl.runtime.reading}
        disabled={disabled}
        readOnly={readOnly}
        tabMatch={ctrl.tabMatch}
        labels={ctrl.meta.labels}
        onInputNode={onInputNode}
        onPhraseNode={onPhraseNode}
        onQueryChange={ctrl.runtime.updateQuery}
        onSubmit={() => void ctrl.runtime.submit()}
        onStop={ctrl.runtime.stopReading}
        onScrollLeftChange={ctrl.setScrollLeft}
      />
      <AfThreadsLayer paths={ctrl.threadPaths} generation={ctrl.runtime.parseGeneration} />
      <AfChipsRow
        query={ctrl.runtime.query}
        clauses={ctrl.runtime.clauses}
        generation={ctrl.runtime.parseGeneration}
        reading={ctrl.runtime.reading}
        suggestions={ctrl.source.suggestions}
        hasSubmitted={ctrl.runtime.hasSubmitted}
        openClauseId={ctrl.openClauseId}
        disabled={disabled}
        readOnly={readOnly}
        labels={ctrl.meta.labels}
        onChipNode={onChipNode}
        onSuggestionSelect={(text) => void ctrl.runtime.submit(text)}
        onChipClick={ctrl.handleChipClick}
        onHoverChange={ctrl.runtime.setHoveredClauseId}
      />
    </div>
  );
};

interface AfCardPanelsProps extends AfPanelProps {
  error: AskFilterProps["error"];
}

const AfCardPanels = ({ ctrl, error, disabled, readOnly }: AfCardPanelsProps) => {
  const { runtime, meta, source, dom, tabMatch, openClause } = ctrl;
  const readbackText =
    runtime.resolvedFilters.length > 0
      ? source.readback(runtime.resolvedFilters)
      : meta.labels.showingEverything;
  const activeError = error ?? runtime.internalError;
  return (
    <>
      <div className="mt-3 min-h-11">
        {runtime.unsureClause && !activeError ? (
          <AfDisambiguationBar
            clause={runtime.unsureClause}
            optionCounts={runtime.optionCounts}
            disabled={disabled}
            readOnly={readOnly}
            firstOptionRef={dom.firstOptionRef}
            onSelect={runtime.answer}
          />
        ) : (
          <AfFooterRow
            error={activeError}
            reading={runtime.reading}
            isDirty={runtime.isDirty}
            hasSubmitted={runtime.hasSubmitted}
            hasTypingQuery={runtime.query.trim().length > 0}
            hasTabMatch={Boolean(tabMatch)}
            readbackText={readbackText}
            canClear={runtime.query.trim().length > 0 || runtime.hasSubmitted}
            disabled={disabled}
            readOnly={readOnly}
            labels={meta.labels}
            onClear={runtime.clear}
          />
        )}
      </div>
      <AfReadingsPopover
        clause={openClause}
        anchorEl={runtime.openMenu?.anchor ?? null}
        labels={meta.labels}
        onSelect={runtime.choose}
        onClose={runtime.closeMenu}
      />
    </>
  );
};

export const AskFilter = (allProps: AskFilterProps) => {
  const ctrl = useAskFilterController(allProps);
  const { onRootNode } = ctrl.dom;
  const disabled = Boolean(allProps.disabled);
  const readOnly = Boolean(allProps.readOnly);

  return (
    <div
      ref={onRootNode}
      data-slot="ask-filter"
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      className={cn(AF_CARD_SHELL_CLASS, allProps.className)}
      {...pickAfDivProps(allProps)}
    >
      <style>{AF_KEYFRAMES_CSS}</style>
      <AfMetaBar
        label={ctrl.meta.label}
        total={ctrl.meta.total}
        unit={ctrl.meta.unit}
        reading={ctrl.runtime.reading}
        countRange={ctrl.runtime.countRange}
        exactCount={ctrl.runtime.exactCount}
        labels={ctrl.meta.labels}
      />
      <AfInteractiveStage ctrl={ctrl} disabled={disabled} readOnly={readOnly} />
      <AfCardPanels ctrl={ctrl} error={allProps.error} disabled={disabled} readOnly={readOnly} />
      {allProps.children && (
        <div
          data-slot="ask-filter-results"
          className="mt-4 min-w-0 border-t border-solid border-border/70 pt-4"
        >
          {allProps.children}
        </div>
      )}
    </div>
  );
};
interface AskFilterItem {
  /** 筛选条件唯一标识 */
  id: string;
  /** 字段标识（用于业务侧匹配过滤） */
  field: string;
  /** 可选字段展示名称 */
  fieldLabel?: string;
  /** 筛选值展示文案 */
  value: string;
  /** 透传给业务侧的原始筛选值或结构化载荷 */
  raw?: unknown;
}

interface AskFilterReading {
  /** 释义唯一标识 */
  id: string;
  /** 胶囊与选项中展示的简称 */
  label: string;
  /** 释义弹层右侧补充说明（例如阈值或范围） */
  detail?: string;
  /** 选中该释义后产出的结构化筛选条件 */
  filter: AskFilterItem;
}

interface AskFilterClause {
  /** 分句唯一标识 */
  id: string;
  /** 对应输入句中的原始短语（用于下划线与连线定位） */
  phrase: string;
  /** 可选显式起止字符索引（缺省时按短语顺序自动定位） */
  start?: number;
  end?: number;
  /** 胶囊左侧字段前缀（如 latency、服务、状态码） */
  field: string;
  /** 候选释义列表（多项时支持切换或消解） */
  readings: AskFilterReading[];
  /** 当前选中的释义下标；缺省且存在多项释义时进入待消解态 */
  selectedIndex?: number;
  /** 待消解态的追问文案（例如「多慢才算慢？」） */
  question?: string;
  /** 待消解态胶囊值文案（缺省时回退为 `${phrase}?`） */
  unsureLabel?: string;
}

type AskFilterReader = (
  text: string,
  signal: AbortSignal,
) => Promise<AskFilterClause[]> | AskFilterClause[];

interface AskFilterData {
  /** 顶部左侧数据集标识 */
  label?: string;
  /** 无筛选条件时的总记录数 */
  total: number;
  /** 无筛选条件时的结果单位文案 */
  unit?: string;
  /** 空白态推荐问句列表 */
  suggestions?: string[];
  /** 自然语言解析器，支持 AbortSignal 中断 */
  read: AskFilterReader;
  /** 给定已生效筛选条件返回匹配数量（消解时按候选项逐一调用以计算区间） */
  count: (filters: AskFilterItem[]) => number;
  /** 将已生效条件转译为自然语言回读文案 */
  readback?: (filters: AskFilterItem[]) => string;
}

interface AskFilterLabels {
  /** 输入框占位提示 */
  placeholder: string;
  /** 提交按钮无障碍标签 */
  submit: string;
  /** 中断解析按钮无障碍标签 */
  stop: string;
  /** 解析进行中状态文案 */
  reading: string;
  /** 解析进行中底部提示文案 */
  readingHint: string;
  /** 输入匹配推荐问句时的快捷键提示 */
  tabHint: string;
  /** 输入与推荐问句完全一致时的快捷键提示 */
  enterHint: string;
  /** 空白态推荐问句前缀 */
  tryPrefix: string;
  /** 清空按钮文案 */
  clear: string;
  /** 空白态引导提示 */
  emptyHint: string;
  /** 修改输入尚未重新提交时的提示 */
  dirtyHint: string;
  /** 已筛选回读前缀 */
  showingPrefix: string;
  /** 无命中规则时的回读文案 */
  showingEverything: string;
  /** 总数后缀格式化 */
  ofTotal: (formattedTotal: string) => string;
  /** 释义弹层标题模板 */
  readingsHeading: (phrase: string) => string;
  /** 释义弹层无障碍名称模板 */
  readingsAriaLabel: (phrase: string) => string;
  /** 解析异常时的兜底错误文案 */
  errorFallback: string;
}

interface AskFilterHandle {
  /** 写入查询文本（不自动提交） */
  type: (text: string) => void;
  /** 提交当前或指定查询文本并触发解析 */
  submit: (text?: string) => Promise<void>;
  /** 选中当前待消解分句的第 index 个候选项 */
  answer: (optionIndex: number) => void;
  /** 打开指定分句的多义项选择弹层 */
  open: (clauseId: string) => void;
  /** 将指定分句切换到第 readingIndex 个释义 */
  choose: (clauseId: string, readingIndex: number) => void;
  /** 清空输入文本与全部筛选条件 */
  clear: () => void;
}

interface AskFilterProps extends Omit<ComponentProps<"div">, "onSubmit"> {
  /** 聚合数据对象；与平铺属性同时传入时，平铺属性优先级更高 */
  data?: AskFilterData;
  /** 顶部左侧数据集标识 */
  label?: string;
  /** 输入框占位提示 */
  placeholder?: string;
  /** 自然语言解析器，支持 AbortSignal 中断 */
  read?: AskFilterReader;
  /** 给定筛选条件返回匹配数量 */
  count?: (filters: AskFilterItem[]) => number;
  /** 无筛选条件时的总记录数 */
  total?: number;
  /** 无筛选条件时的结果单位文案 */
  unit?: string;
  /** 将已生效筛选条件转译为自然语言回读文案 */
  readback?: (filters: AskFilterItem[]) => string;
  /** 空白态推荐问句 */
  suggestions?: string[];
  /** 非受控初始输入文本 */
  defaultQuery?: string;
  /** 非受控初始分句列表（可用于首屏直接展示解析或待消解态） */
  defaultClauses?: AskFilterClause[];
  /** 禁用输入与全部交互 */
  disabled?: boolean;
  /** 只读态：阻止修改查询与切换释义 */
  readOnly?: boolean;
  /** 外部注入的错误提示 */
  error?: ReactNode;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<AskFilterLabels>;
  /** 命令式控制句柄 */
  handleRef?: Ref<AskFilterHandle>;
  /** 已生效筛选条件变更回调 */
  onFilters?: (filters: AskFilterItem[]) => void;
  /** 输入文本变化回调 */
  onQueryChange?: (query: string) => void;
  /** 分句状态变化回调 */
  onClausesChange?: (clauses: AskFilterClause[]) => void;
  /** 可选下方内容插槽（如实时过滤的数据表或结果列表） */
  children?: ReactNode;
}
const AF_KEYFRAMES_CSS = `
@keyframes matt-af-thread-draw {
  from { stroke-dasharray: 0 1; }
  to { stroke-dasharray: 1 1; }
}
@keyframes matt-af-dot-pop {
  from { opacity: 0; transform: scale(0); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes matt-af-chip-in {
  from { transform: translateY(-5px) scale(0.96); }
  to { transform: translateY(0) scale(1); }
}
@keyframes matt-af-bar-in {
  from { transform: translateY(-5px) scale(0.985); }
  to { transform: translateY(0) scale(1); }
}
@keyframes matt-af-popover-in {
  from { opacity: 0; transform: translateY(-4px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes matt-af-skel-pulse {
  0%, 100% { opacity: 0.48; }
  50% { opacity: 0.92; }
}
.matt-af-thread {
  stroke-dasharray: 1 1;
  animation: matt-af-thread-draw 480ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.matt-af-dot {
  transform-box: fill-box;
  transform-origin: center;
  animation: matt-af-dot-pop 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.matt-af-chip {
  animation: matt-af-chip-in 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.matt-af-bar {
  animation: matt-af-bar-in 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.matt-af-popover {
  transform-origin: left top;
  animation: matt-af-popover-in 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.matt-af-skel {
  animation: matt-af-skel-pulse 1.2s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .matt-af-thread,
  .matt-af-dot,
  .matt-af-chip,
  .matt-af-bar,
  .matt-af-popover,
  .matt-af-skel {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
    stroke-dasharray: 1 1 !important;
  }
}
`;

const AF_CARD_SHELL_CLASS =
  "relative w-full min-w-0 overflow-x-clip rounded-[var(--ui-radius-3xl)] border border-solid border-border/80 bg-card p-5 font-sans text-foreground shadow-[0_18px_46px_-22px_rgba(0,0,0,0.16)] sm:p-6 dark:border-white/12 dark:shadow-[0_32px_68px_-28px_rgba(0,0,0,0.62)]";

const AF_META_BAR_CLASS =
  "flex min-h-4 flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[10.5px] tracking-[0.06em] uppercase";

const AF_INPUT_PILL_CLASS =
  "relative mt-3 flex h-12 w-full items-center rounded-full border border-solid border-border/85 bg-background pr-2 pl-5 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_12px_28px_-14px_rgba(0,0,0,0.2)] transition-[border-color,box-shadow] duration-(--ui-duration-normal) focus-within:border-ring/70 dark:border-white/15 dark:shadow-[0_14px_30px_-14px_rgba(0,0,0,0.85)]";

const AF_INPUT_TEXT_CLASS =
  "w-full min-w-0 border-0 bg-transparent font-sans text-[15px] leading-normal tracking-[-0.01em] outline-none sm:text-base placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60";

const AF_SUBMIT_BTN_CLASS =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground text-background transition-[opacity,transform] duration-(--ui-duration-fast) hover:opacity-90 active:scale-95 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-25";

const AF_SUGGESTION_BTN_CLASS =
  "inline-flex min-h-7 cursor-pointer items-center rounded-lg border border-solid border-transparent bg-muted px-2.5 py-1 text-left font-sans text-[13px] text-foreground transition-[opacity,background-color,border-color,transform] duration-(--ui-duration-fast) hover:border-border/80 hover:bg-accent active:scale-[0.98] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

const AF_CHIP_BASE_CLASS =
  "matt-af-chip inline-flex min-h-7 items-center gap-1.5 rounded-lg border border-solid px-2 py-1 font-sans text-[13px] leading-tight transition-[background-color,border-color,color,box-shadow,transform] duration-(--ui-duration-fast) active:scale-[0.97] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

const AF_CHIP_UNSURE_CLASS =
  "cursor-pointer border-dashed border-warning bg-warning/10 text-warning hover:bg-warning/15";

const AF_CHIP_ACTIVE_CLASS =
  "cursor-pointer border-trail/45 bg-trail/12 text-trail-strong shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--trail)_35%,transparent)]";

const AF_CHIP_RESOLVED_CLASS =
  "cursor-pointer border-border/80 bg-muted/75 text-foreground hover:bg-accent";

const AF_CHIP_STATIC_CLASS = "border-border/75 bg-muted/65 text-foreground";

const AF_DISAMBIGUATION_BAR_CLASS =
  "matt-af-bar flex flex-wrap items-center gap-2 rounded-[13px] border border-solid border-border/85 bg-card px-3 py-1.5 shadow-[0_8px_24px_-14px_rgba(0,0,0,0.18)] dark:border-white/15";

const AF_DISAMBIGUATION_OPTION_CLASS =
  "matt-af-chip inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-solid border-border/70 bg-muted/75 pr-3 pl-1.5 font-sans text-[13px] text-foreground transition-[background-color,border-color,transform] duration-(--ui-duration-instant) hover:border-ring/60 hover:bg-accent active:scale-[0.97] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

const AF_POPOVER_SHELL_CLASS =
  "matt-af-popover fixed z-[var(--ui-z-popover)] min-w-[236px] max-w-[calc(100vw-24px)] rounded-[13px] border border-solid border-border/85 bg-popover p-1.5 text-popover-foreground shadow-[0_24px_50px_-16px_rgba(0,0,0,0.32)] backdrop-blur-xl dark:border-white/15 dark:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.82)]";

const AF_POPOVER_OPTION_CLASS =
  "flex h-8 w-full cursor-pointer items-center justify-between gap-4 rounded-lg border-0 bg-transparent px-2.5 text-left font-sans text-[13px] text-popover-foreground transition-colors duration-(--ui-duration-instant) hover:bg-accent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

const AF_CLEAR_BTN_CLASS =
  "shrink-0 cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 font-sans text-[13px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-instant) hover:bg-accent hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
const OPERATOR_LABEL_KEYS = {
  is: "operatorIs",
  is_not: "operatorIsNot",
  contains: "operatorContains",
  gt: "operatorGt",
  lt: "operatorLt",
} as const satisfies Record<FilterOperator, keyof FiltersLabels>;

/** 按 labels 取运算符的展示文案 */
const operatorLabel = (operator: FilterOperator, labels: FiltersLabels): string =>
  labels[OPERATOR_LABEL_KEYS[operator]];

const getDefaultOperators = (field: FilterFieldConfig): FilterOperator[] => {
  if (field.operators && field.operators.length > 0) return field.operators;
  if (field.type === "select") return ["is", "is_not"];
  if (field.type === "number") return ["gt", "lt", "is"];
  return ["contains", "is", "is_not"];
};

const createRuleForField = (field: FilterFieldConfig, seq: number): FilterRule => ({
  id: `${field.key}-${seq}`,
  field: field.key,
  operator: getDefaultOperators(field)[0] ?? "is",
  value: field.type === "select" ? (field.options?.[0]?.value ?? "") : "",
});

const matchesRule = (raw: string | number | undefined, rule: FilterRule): boolean => {
  if (rule.value.trim() === "") return true;
  if (raw === undefined) return false;
  const target = rule.value.trim();
  const str = String(raw);
  if (rule.operator === "is") return str.toLowerCase() === target.toLowerCase();
  if (rule.operator === "is_not") return str.toLowerCase() !== target.toLowerCase();
  if (rule.operator === "contains") return str.toLowerCase().includes(target.toLowerCase());
  const numVal = Number(raw);
  const numTarget = Number(target);
  if (Number.isNaN(numVal) || Number.isNaN(numTarget)) return true;
  return rule.operator === "gt" ? numVal > numTarget : numVal < numTarget;
};

/** 按多条筛选规则执行 AND 组合过滤 */
export const applyFilterRules = <T,>(
  items: readonly T[],
  rules: readonly FilterRule[],
  getFieldValue: (item: T, fieldKey: string) => string | number | undefined,
): T[] => {
  if (rules.length === 0) return [...items];
  return items.filter((item) =>
    rules.every((rule) => matchesRule(getFieldValue(item, rule.field), rule)),
  );
};
/** 胶囊内各部件共享的文案与禁用状态 */
interface FilterPartView {
  labels: FiltersLabels;
  disabled: boolean;
}

interface OperatorPickerProps {
  field: FilterFieldConfig;
  operator: FilterOperator;
  onSelect: (op: FilterOperator) => void;
  view: FilterPartView;
}

const OperatorPicker = ({ field, operator, onSelect, view }: OperatorPickerProps) => {
  const [open, setOpen] = useState(false);
  const current = operatorLabel(operator, view.labels);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={view.labels.operatorTrigger(field.label, current)}
        disabled={view.disabled}
        className="inline-flex cursor-pointer items-center border-0 border-r border-solid border-border/75 bg-muted/35 px-2 font-sans text-inherit text-foreground/80 transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        {current}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          sideOffset={6}
          align="start"
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup className={FILTER_POPUP_CLASS}>
            {getDefaultOperators(field).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => (onSelect(op), setOpen(false))}
                className={FILTER_OPTION_BTN_CLASS}
              >
                <span>{operatorLabel(op, view.labels)}</span>
                {op === operator && (
                  <Check aria-hidden="true" className="size-3.5 text-foreground" />
                )}
              </button>
            ))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};

const ValuePopupBody = ({
  field,
  value,
  onChange,
  onClose,
  labels,
}: {
  field: FilterFieldConfig;
  value: string;
  onChange: (next: string) => void;
  onClose: () => void;
  labels: FiltersLabels;
}) =>
  field.type === "select" ? (
    <div className="flex flex-col gap-0.5">
      {(field.options ?? []).map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => {
            onChange(opt.value);
            onClose();
          }}
          className={FILTER_OPTION_BTN_CLASS}
        >
          <span>{opt.label}</span>
          {opt.value === value && <Check aria-hidden="true" className="size-3.5 text-foreground" />}
        </button>
      ))}
    </div>
  ) : (
    <div className="p-1">
      <input
        type={field.type === "number" ? "number" : "text"}
        aria-label={labels.editValue(field.label)}
        value={value}
        placeholder={field.placeholder ?? labels.valuePlaceholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onClose();
        }}
        className="box-border h-8 w-44 rounded-lg border border-solid border-border bg-background px-2.5 font-sans text-xs text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      />
    </div>
  );

const formatRuleValue = (field: FilterFieldConfig, value: string, labels: FiltersLabels) => {
  if (field.type === "select") {
    return field.options?.find((opt) => opt.value === value)?.label ?? labels.selectValue;
  }
  return value || field.placeholder || labels.inputValue;
};

const ValueEditor = ({
  field,
  value,
  onChange,
  view,
}: {
  field: FilterFieldConfig;
  value: string;
  onChange: (next: string) => void;
  view: FilterPartView;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        disabled={view.disabled}
        className="inline-flex max-w-40 cursor-pointer items-center gap-1 border-0 border-r border-solid border-border/75 bg-transparent px-2.5 font-sans text-inherit font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className={cn("truncate", !value && "font-normal text-muted-foreground")}>
          {formatRuleValue(field, value, view.labels)}
        </span>
        <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          sideOffset={6}
          align="start"
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup className={FILTER_POPUP_CLASS}>
            <ValuePopupBody
              field={field}
              value={value}
              onChange={onChange}
              onClose={() => setOpen(false)}
              labels={view.labels}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};

const FilterPill = ({
  rule,
  field,
  size,
  onUpdate,
  onRemove,
  view,
}: {
  rule: FilterRule;
  field: FilterFieldConfig;
  size: FiltersSize;
  onUpdate: (patch: Partial<FilterRule>) => void;
  onRemove: () => void;
  view: FilterPartView;
}) => (
  <div data-slot="filter-pill" className={filterPillVariants({ size })}>
    <span className="inline-flex items-center gap-1.5 border-r border-solid border-border/75 bg-muted/45 px-2.5 font-medium text-foreground">
      {field.icon && (
        <span
          aria-hidden="true"
          className="inline-flex size-3.5 items-center text-muted-foreground"
        >
          {field.icon}
        </span>
      )}
      <span>{field.label}</span>
    </span>
    <OperatorPicker
      field={field}
      operator={rule.operator}
      onSelect={(operator) => onUpdate({ operator })}
      view={view}
    />
    <ValueEditor
      field={field}
      value={rule.value}
      onChange={(value) => onUpdate({ value })}
      view={view}
    />
    <button
      type="button"
      aria-label={view.labels.remove(field.label)}
      disabled={view.disabled}
      onClick={onRemove}
      className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent px-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const FieldMenuOption = ({ field, onPick }: { field: FilterFieldConfig; onPick: () => void }) => (
  <button type="button" onClick={onPick} className={FILTER_OPTION_BTN_CLASS}>
    <span className="inline-flex items-center gap-2">
      {field.icon && (
        <span
          aria-hidden="true"
          className="inline-flex size-3.5 items-center text-muted-foreground"
        >
          {field.icon}
        </span>
      )}
      <span>{field.label}</span>
    </span>
  </button>
);

const AddFilterMenu = ({
  fields,
  size,
  onAdd,
  view,
}: {
  fields: FilterFieldConfig[];
  size: FiltersSize;
  onAdd: (field: FilterFieldConfig) => void;
  view: FilterPartView;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        disabled={view.disabled}
        className={cn(
          "box-border inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-border bg-card font-sans font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:border-foreground/30 hover:bg-secondary/55 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
          size === "sm" ? "h-7 px-2.5 text-[11px]" : "h-8 px-3 text-xs",
        )}
      >
        <Plus aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>{view.labels.add}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          sideOffset={6}
          align="start"
          className="z-(--ui-z-popover) outline-none"
        >
          <Popover.Popup className={FILTER_POPUP_CLASS}>
            {fields.map((field) => (
              <FieldMenuOption
                key={field.key}
                field={field}
                onPick={() => {
                  onAdd(field);
                  setOpen(false);
                }}
              />
            ))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
const useFilterRules = (
  rules: FilterRule[] | undefined,
  defaultRules: FilterRule[],
  onRulesChange?: (rules: FilterRule[]) => void,
) => {
  const seqRef = useRef(1);
  const [innerRules, setInnerRules] = useState<FilterRule[]>(defaultRules);
  const activeRules = rules !== undefined ? rules : innerRules;

  const commit = (next: FilterRule[]) => {
    if (rules === undefined) setInnerRules(next);
    onRulesChange?.(next);
  };

  return {
    activeRules,
    add: (field: FilterFieldConfig) => {
      seqRef.current += 1;
      commit([...activeRules, createRuleForField(field, seqRef.current)]);
    },
    update: (id: string, patch: Partial<FilterRule>) =>
      commit(activeRules.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule))),
    remove: (id: string) => commit(activeRules.filter((rule) => rule.id !== id)),
    clear: () => commit([]),
  };
};

const ClearFiltersButton = ({
  disabled,
  label,
  onClear,
}: {
  disabled: boolean;
  label: string;
  onClear: () => void;
}) => (
  <button
    type="button"
    data-slot="filters-clear"
    disabled={disabled}
    onClick={onClear}
    className="cursor-pointer rounded-full border-0 bg-transparent px-2.5 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
  >
    {label}
  </button>
);

export const Filters = ({
  fields,
  rules,
  defaultRules = [],
  onRulesChange,
  size = "default",
  disabled = false,
  labels,
  className,
  ...props
}: FiltersProps) => {
  const state = useFilterRules(rules, defaultRules, onRulesChange);
  const view = useMemo<FilterPartView>(
    () => ({ labels: { ...DEFAULT_FILTERS_LABELS, ...labels }, disabled }),
    [labels, disabled],
  );
  const fieldByKey = useMemo(() => new Map(fields.map((field) => [field.key, field])), [fields]);

  return (
    <div
      data-slot="filters"
      data-size={size}
      data-disabled={disabled || undefined}
      className={cn("flex flex-wrap items-center gap-2 font-sans", className)}
      {...props}
    >
      {state.activeRules.map((rule) => {
        const field = fieldByKey.get(rule.field);
        if (!field) return null;
        return (
          <FilterPill
            key={rule.id}
            rule={rule}
            field={field}
            size={size}
            view={view}
            onUpdate={(patch) => state.update(rule.id, patch)}
            onRemove={() => state.remove(rule.id)}
          />
        );
      })}
      <AddFilterMenu fields={fields} size={size} view={view} onAdd={state.add} />
      {state.activeRules.length > 0 && (
        <ClearFiltersButton disabled={disabled} label={view.labels.clear} onClear={state.clear} />
      )}
    </div>
  );
};
