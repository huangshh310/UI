/**
 * AskFilter 胶囊行视图（含解析骨架态与推荐问句前缀高亮）。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import { getAfSelectedReading, isAfClauseUnsure } from "./ask-filter.model.js";
import type { AskFilterClause, AskFilterLabels } from "./ask-filter.types.js";
import {
  AF_CHIP_ACTIVE_CLASS,
  AF_CHIP_BASE_CLASS,
  AF_CHIP_RESOLVED_CLASS,
  AF_CHIP_STATIC_CLASS,
  AF_CHIP_UNSURE_CLASS,
  AF_SUGGESTION_BTN_CLASS,
} from "./ask-filter.variants.js";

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

export interface AfChipsRowProps {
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

export const AfChipsRow = (props: AfChipsRowProps) => {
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
