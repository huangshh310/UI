import { cn } from "@matt-ui/utils";
import { ArrowUp } from "lucide-react";
import { useId, type RefObject } from "react";
import type {
  DecisionTreeLabels,
  TreeDecisionOption,
  TreeDecisionText,
} from "./decision-tree.types.js";
import {
  branchAction,
  branchBox,
  branchIcon,
  branchKey,
  branchLine,
  branchPick,
} from "./decision-tree.variants.js";

interface Notes {
  flag?: string;
  note: (id?: string) => void;
  labels: DecisionTreeLabels;
}

function Consequence({ line, flag, note, labels }: { line: TreeDecisionText } & Notes) {
  const uid = useId();
  if (typeof line === "string") return <span>{line}</span>;
  return (
    <span>
      {line.map((item, i) => {
        if (typeof item === "string") return item;
        const id = uid + "-" + i;
        return (
          <span key={id} className="relative">
            <button
              type="button"
              data-tree-note={id}
              aria-describedby={id}
              onMouseEnter={() => note(id)}
              onMouseLeave={() => note()}
              onFocus={() => note(id)}
              onBlur={() => note()}
              onClick={() => note(id)}
              className={cn(
                branchAction,
                "relative inline rounded-sm bg-warning/10 px-0.5 py-0 text-xs leading-[17px] text-warning hover:bg-warning/15",
              )}
            >
              {item.text}
            </button>
            <span
              role="tooltip"
              id={id}
              hidden={flag !== id}
              className="absolute bottom-full left-0 z-(--ui-z-tooltip) mb-1 w-48 max-w-[66cqw] rounded-lg bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-border @min-[640px]/tree:-left-12"
            >
              <strong className="block text-warning">{labels.agentNote}</strong>
              {item.note}
              {item.source && (
                <span className="mt-1 block text-muted-foreground">{item.source}</span>
              )}
            </span>
          </span>
        );
      })}
    </span>
  );
}

interface BranchProps extends Notes {
  option: TreeDecisionOption;
  index: number;
  select: (i: number, child?: number) => void;
  active: number | null;
  selected?: number;
  hover: (i: number | null) => void;
  busy: boolean;
}

export function Branch(props: BranchProps) {
  const { option, index, active, hover, select, busy, selected, labels } = props;
  const chosen = selected === index;
  const lit = active === index || chosen;
  return (
    <div
      className={branchLine}
      data-slot="decision-tree-branch"
      data-tree-branch=""
      data-pick={option.pick || undefined}
      data-selected-branch={chosen || undefined}
      onMouseEnter={() => hover(index)}
      onMouseLeave={() => hover(null)}
      onFocus={() => hover(index)}
      onBlur={() => hover(null)}
    >
      <button
        type="button"
        disabled={busy}
        data-tree-option=""
        aria-keyshortcuts={selected === undefined ? String(index + 1) : undefined}
        aria-pressed={option.next ? chosen : undefined}
        onClick={() => select(index)}
        className={cn(
          branchAction,
          branchBox,
          "items-start px-3 py-[9px] font-medium hover:bg-card",
          option.pick && "shadow-sm ring-trail/25",
          lit && "shadow-md shadow-trail/20 ring-trail/40",
        )}
      >
        <span aria-hidden className={cn(branchKey, "mt-px")}>
          {index + 1}
        </span>
        <span className="grid min-w-0 gap-0.5">
          <Label option={option} />
          {option.pick && <span className={branchPick}>{labels.agentPick}</span>}
        </span>
      </button>
      <BranchPreview {...props} />
    </div>
  );
}

function BranchPreview(props: BranchProps) {
  const { option } = props;
  return option.next ? (
    <FollowUp {...props} />
  ) : option.effects?.length ? (
    <div
      data-tree-target=""
      className="ml-[18px] min-w-0 justify-self-start rounded-lg bg-foreground/[0.025] px-3 py-[9px] ring-1 ring-border @min-[640px]/tree:ml-0"
    >
      <Effects option={option} flag={props.flag} note={props.note} labels={props.labels} />
    </div>
  ) : null;
}

interface OtherProps {
  index: number;
  input: RefObject<HTMLTextAreaElement | null>;
  other?: string;
  busy: boolean;
  labels: DecisionTreeLabels;
  edit: (v: string) => void;
  send: () => void;
}

export function Instruction({ index, input, other, busy, labels, edit, send }: OtherProps) {
  return (
    <div className={branchLine} data-slot="decision-tree-other" data-tree-branch="">
      {other === undefined ? (
        <button
          type="button"
          disabled={busy}
          className={cn(
            branchAction,
            "justify-self-start rounded-lg px-3 py-[9px] text-muted-foreground ring-1 ring-foreground/10 ring-inset @min-[640px]/tree:justify-self-stretch",
          )}
          aria-keyshortcuts={String(index + 1)}
          onClick={() => edit("")}
        >
          <span aria-hidden className={branchKey}>
            {index + 1}
          </span>
          {labels.otherTrigger}
        </button>
      ) : (
        <div
          className={cn(
            branchBox,
            "flex items-end gap-1 p-2 focus-within:ring-2 focus-within:ring-ring @min-[640px]/tree:col-span-2",
          )}
        >
          <textarea
            rows={2}
            ref={input}
            disabled={busy}
            aria-label={labels.otherAria}
            value={other}
            onChange={(e) => edit(e.target.value)}
            className="m-0 w-full min-w-0 resize-none border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none [field-sizing:content]"
            placeholder={labels.otherPlaceholder}
          />
          <button
            type="button"
            aria-label={labels.send}
            disabled={busy || !other.trim()}
            className={cn(branchAction, "bg-primary text-primary-foreground hover:bg-primary/90")}
            onClick={send}
          >
            <ArrowUp size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

function Effects({ option, ...notes }: { option: TreeDecisionOption } & Notes) {
  if (!option.effects?.length) return null;
  return (
    <div className="flex min-w-0 items-center gap-2.5 text-xs leading-[17px] text-muted-foreground">
      <div className="grid min-w-0 gap-px [overflow-wrap:anywhere]">
        {option.effects.map((line, i) => (
          <Consequence key={i} line={line} {...notes} />
        ))}
      </div>
      {!!option.apps?.length && (
        <span aria-hidden className="flex shrink-0 -space-x-[3px]">
          {option.apps.map((app, i) => (
            <span className={cn(branchIcon, "size-5 rounded-md")} key={i}>
              {app}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}

function Label({ option }: { option: TreeDecisionOption }) {
  return (
    <span className="flex min-w-0 items-center gap-[7px] [overflow-wrap:anywhere]">
      {option.icon && (
        <span aria-hidden className={branchIcon}>
          {option.icon}
        </span>
      )}
      <span>{option.label}</span>
    </span>
  );
}

function ChildBranch({
  child,
  i,
  parent,
}: {
  child: TreeDecisionOption;
  i: number;
  parent: BranchProps;
}) {
  const { select, index, selected, busy, flag, note, labels } = parent;
  const open = index === selected;
  return (
    <div
      data-child-card=""
      data-pick={child.pick || undefined}
      className={cn(
        branchBox,
        "grid max-w-full gap-0.5 px-2.5 pt-1.5 pb-[7px] hover:ring-trail/40 focus-within:ring-trail/40",
        child.pick && "ring-trail/25",
      )}
    >
      <button
        type="button"
        data-tree-child=""
        disabled={busy}
        onClick={() => select(index, i)}
        aria-keyshortcuts={open ? String(i + 1) : undefined}
        className={cn(
          branchAction,
          "flex-wrap gap-y-0.5 p-0 font-medium after:absolute after:inset-0 after:rounded-lg hover:bg-transparent",
        )}
      >
        {open && (
          <span aria-hidden className={branchKey}>
            {i + 1}
          </span>
        )}
        <Label option={child} />
        {child.pick && <span className={branchPick}>{labels.agentPick}</span>}
      </button>
      <Effects option={child} flag={flag} note={note} labels={labels} />
    </div>
  );
}

function FollowUp(props: BranchProps) {
  const { option, index, selected, labels } = props;
  const next = option.next!;
  const open = selected === index;
  return (
    <div className="ml-[18px] grid min-w-0 justify-items-start gap-2 @min-[640px]/tree:ml-0">
      <div
        data-tree-target=""
        className={cn(
          branchBox,
          "px-2.5 py-1.5 text-[12.5px] leading-[17px] font-medium [overflow-wrap:anywhere]",
        )}
      >
        {next.question}
        {!open && (
          <span className="ml-1.5 font-normal text-muted-foreground @min-[640px]/tree:hidden">
            {labels.followUpCount(next.options.length)}
          </span>
        )}
      </div>
      <div
        className={cn(
          "min-w-0 justify-items-start gap-1.5 pl-[22px] @min-[640px]/tree:grid",
          open ? "grid" : "hidden",
        )}
      >
        {next.options.map((child, i) => (
          <ChildBranch key={child.label} child={child} i={i} parent={props} />
        ))}
      </div>
    </div>
  );
}
