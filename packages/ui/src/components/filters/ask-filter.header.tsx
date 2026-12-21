/**
 * AskFilter 输入胶囊（带下划线镜像层与 Tab 补全）与 SVG 细丝连线层视图。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUp, Square } from "lucide-react";
import type { AfThreadPath } from "./ask-filter.layout.js";
import { type AfQuerySegment, buildAfQuerySegments, isAfClauseUnsure } from "./ask-filter.model.js";
import type { AskFilterClause, AskFilterLabels } from "./ask-filter.types.js";
import {
  AF_INPUT_PILL_CLASS,
  AF_INPUT_TEXT_CLASS,
  AF_SUBMIT_BTN_CLASS,
} from "./ask-filter.variants.js";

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

export interface AfInputPillProps {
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

export const AfInputPill = (props: AfInputPillProps) => (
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

export const AfThreadsLayer = ({
  paths,
  generation,
}: {
  paths: AfThreadPath[];
  generation: number;
}) => {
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
