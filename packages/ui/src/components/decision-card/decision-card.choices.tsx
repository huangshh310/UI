import { cn } from "@matt-ui/utils";
import { ArrowUp } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import type {
  DecisionAnswer,
  DecisionCardItem,
  DecisionCardLabels,
  DecisionOption,
} from "./decision-card.types.js";
import { cardAction, digitClass, optionClass } from "./decision-card.variants.js";

interface ChoiceProps {
  decision: DecisionCardItem;
  labels: DecisionCardLabels;
  draft: string;
  update: (text: string) => void;
  answer: (choice: DecisionAnswer, name: string) => void;
}

function Preview({ option }: { option: DecisionOption }) {
  return (
    <div
      aria-hidden
      className="flex aspect-[3/2] w-16 shrink-0 items-center justify-center rounded-md bg-muted/50 p-1.5 @min-[420px]/decision:w-full @min-[420px]/decision:p-2"
    >
      {option.preview ?? (
        <div className="relative size-full overflow-hidden rounded-md bg-card shadow-sm">
          {option.blocks?.map(([x, y, w, h, opacity], index) => (
            <span
              key={index}
              className="absolute rounded-sm bg-foreground"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${w}%`,
                height: `${h}%`,
                opacity: opacity ?? 0.15,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OptionContents({
  option,
  number,
  tile,
  labels,
}: {
  option: DecisionOption;
  number: number;
  tile: boolean;
  labels: DecisionCardLabels;
}) {
  return (
    <>
      {tile && <Preview option={option} />}
      <div className="flex min-w-0 flex-1 items-center gap-2 self-stretch">
        <span aria-hidden className={digitClass}>
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <div className="line-clamp-2 font-medium break-words">{option.title}</div>
          {option.summary && (
            <div className="truncate text-xs leading-[18px] text-muted-foreground">
              {option.summary}
            </div>
          )}
        </div>
        {option.recommended && (
          <span
            className={cn(
              "max-w-[38%] truncate rounded-sm bg-muted px-1.5 py-0.5 text-[11px] leading-[15px] text-muted-foreground group-hover/choice:bg-card",
              tile &&
                "@min-[420px]/decision:absolute @min-[420px]/decision:top-2 @min-[420px]/decision:right-2 @min-[420px]/decision:max-w-[90%] @min-[420px]/decision:bg-card",
            )}
          >
            {labels.recommended}
          </span>
        )}
      </div>
    </>
  );
}

function OwnAnswer({
  decision,
  draft,
  update,
  answer,
  labels,
  number,
}: ChoiceProps & { number: number }) {
  const text = draft.trim();
  function submit() {
    if (text) answer({ text }, text);
  }
  return (
    <div className="mt-1 flex min-h-9 items-center gap-2 rounded-md px-1.5 focus-within:ring-1 focus-within:ring-input pointer-coarse:min-h-11">
      <span aria-hidden className={digitClass}>
        {number}
      </span>
      <input
        type="text"
        aria-label={`${labels.own}: ${decision.question}`}
        aria-keyshortcuts={String(number)}
        placeholder={`${labels.own}…`}
        value={draft}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
          e.preventDefault();
          submit();
        }}
        className="m-0 min-h-8 w-full min-w-0 appearance-none border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none placeholder:text-muted-foreground"
      />
      <button
        type="button"
        className={cn(
          cardAction,
          "size-7 bg-foreground text-background hover:bg-foreground/90 hover:text-background disabled:invisible",
        )}
        aria-label={labels.send}
        onClick={submit}
        disabled={!text}
      >
        <ArrowUp size={16} aria-hidden />
      </button>
    </div>
  );
}

function moveChoice(e: KeyboardEvent<HTMLDivElement>, index: number, count: number) {
  const field = e.target instanceof HTMLInputElement ? e.target : null;
  if (field && (e.key !== "ArrowUp" || field.value)) return;
  const rows = e.currentTarget.querySelectorAll<HTMLElement>('[role="option"], input');
  const position = field ? count : index;
  const targets: Record<string, number> = {
    ArrowUp: position - 1,
    ArrowLeft: position - 1,
    ArrowRight: position + 1,
    ArrowDown: position + 1,
    Home: 0,
    End: count - 1,
  };
  if (!Object.hasOwn(targets, e.key)) return;
  e.preventDefault();
  rows[targets[e.key]!]?.focus();
}

function useOptions(props: ChoiceProps) {
  const { decision, labels, answer } = props;
  const tile = decision.kind === "pick";
  const approval = decision.kind === "approval";
  const options: readonly DecisionOption[] = approval
    ? [
        { id: "approve", title: labels.approve },
        { id: "decline", title: labels.decline },
      ]
    : (decision.options ?? []);
  const [selected, select] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.recommended),
    ),
  );
  const active = Math.min(selected, options.length - 1);
  function choose(index: number) {
    const option = options[index]!;
    answer(approval ? (index === 0 ? "approve" : "decline") : { option: option.id }, option.title);
  }
  return { active, select, choose, tile, options };
}
function handleKey(
  e: KeyboardEvent<HTMLDivElement>,
  active: number,
  count: number,
  choose: (index: number) => void,
) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return;
  if (e.target instanceof HTMLInputElement) return moveChoice(e, active, count);
  const key = Number(e.key);
  if (key > 0 && key <= count + 1) {
    e.preventDefault();
    if (key === count + 1) e.currentTarget.querySelector("input")?.focus();
    else choose(key - 1);
  } else moveChoice(e, active, count);
}

export function DecisionChoices(props: ChoiceProps) {
  const { labels, decision } = props;
  const { active, select, choose, tile, options } = useOptions(props);
  return (
    <div onKeyDownCapture={(e) => handleKey(e, active, options.length, choose)}>
      {!!options.length && (
        <div
          {...{ role: "listbox", "aria-label": decision.question }}
          className={cn("grid min-w-0", tile && "gap-1 @min-[420px]/decision:grid-cols-3")}
        >
          {options.map((option, i) => (
            <button
              type="button"
              {...{ role: "option", "aria-selected": i === active }}
              key={option.id}
              aria-keyshortcuts={String(i + 1)}
              tabIndex={i === active ? 0 : -1}
              onFocus={() => select(i)}
              onClick={() => choose(i)}
              className={cn(
                optionClass,
                "m-0 appearance-none border-0 bg-transparent font-[inherit] text-inherit",
                tile && "gap-1 @min-[420px]/decision:flex-col @min-[420px]/decision:p-1",
              )}
            >
              <OptionContents option={option} number={i + 1} tile={tile} labels={labels} />
            </button>
          ))}
        </div>
      )}
      <OwnAnswer {...props} number={options.length + 1} />
    </div>
  );
}
