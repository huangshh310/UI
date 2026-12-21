/**
 * AskFilter 歧义消解栏视图。
 */
import { cn } from "@matt-ui/utils";
import type { RefObject } from "react";
import { formatAfCount } from "./ask-filter.model.js";
import type { AskFilterClause, AskFilterReading } from "./ask-filter.types.js";
import {
  AF_DISAMBIGUATION_BAR_CLASS,
  AF_DISAMBIGUATION_OPTION_CLASS,
} from "./ask-filter.variants.js";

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

export const AfDisambiguationBar = ({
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
