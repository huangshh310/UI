import { cn } from "@matt-ui/utils";
import { ArrowUp, Check, ChevronRight } from "lucide-react";
import { useId, type RefObject } from "react";
import type { TreeDecisionOption, TreeDecisionText } from "./decision-tree.types.js";
import { branchAction, branchBox, branchLine } from "./decision-tree.variants.js";
interface Notes {
  flag?: string;
  note: (id?: string) => void;
}
function Consequence({ line, flag, note }: { line: TreeDecisionText } & Notes) {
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
              className={cn(branchAction, "inline bg-warning/10 px-1 py-0 text-warning")}
            >
              {item.text}
            </button>
            <span
              role="tooltip"
              id={id}
              hidden={flag !== id}
              className="absolute right-0 bottom-full z-(--ui-z-tooltip) mb-1 w-56 max-w-[80cqw] rounded-lg bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-border"
            >
              <strong className="block text-warning">Agent’s note</strong>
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
  choose: (i: number) => void;
  active: number | null;
  hover: (i: number | null) => void;
  busy: boolean;
}
export function Branch({ option, index, active, hover, choose, busy, ...notes }: BranchProps) {
  return (
    <div
      className={cn(
        branchLine,
        active !== null &&
          active !== index &&
          "text-muted-foreground [&_button[data-tree-option]]:shadow-none",
      )}
    >
      <button
        type="button"
        disabled={busy}
        data-tree-option=""
        aria-keyshortcuts={String(index + 1)}
        onMouseEnter={() => hover(index)}
        onMouseLeave={() => hover(null)}
        onFocus={() => hover(index)}
        onBlur={() => hover(null)}
        onClick={() => choose(index)}
        className={cn(
          branchAction,
          branchBox,
          "px-3 py-2.5",
          option.pick && "ring-trail/60",
          active === index && "ring-2 ring-trail",
        )}
      >
        <OptionContent option={option} index={index} />
      </button>
      <Effects option={option} {...notes} />
    </div>
  );
}
interface OtherProps {
  index: number;
  input: RefObject<HTMLTextAreaElement | null>;
  other?: string;
  busy: boolean;
  edit: (v: string) => void;
  send: () => void;
}
export function Instruction({ index, input, other, busy, edit, send }: OtherProps) {
  return (
    <div className={branchLine}>
      {other === undefined ? (
        <button
          type="button"
          disabled={busy}
          className={cn(branchAction, branchBox, "px-3 py-2.5 text-muted-foreground")}
          aria-keyshortcuts={String(index + 1)}
          onClick={() => edit("")}
        >
          <span aria-hidden>{index + 1}</span>Other…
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
            aria-label="Other instruction"
            value={other}
            onChange={(e) => edit(e.target.value)}
            className="m-0 w-full min-w-0 resize-none border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none [field-sizing:content]"
            placeholder="Tell the agent what to do instead…"
          />
          <button
            type="button"
            aria-label="Send"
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
  const linked = option.next || option.effects?.length;
  return (
    <>
      {linked ? (
        <div className="relative grid min-w-0 gap-1 rounded-lg bg-muted/30 px-3 py-2 text-xs break-words text-muted-foreground before:absolute before:top-1/2 before:right-full before:hidden before:h-px before:w-6 before:bg-border @min-[640px]/tree:before:block">
          {option.effects?.map((line, i) => (
            <Consequence key={i} line={line} {...notes} />
          ))}
          {option.next && (
            <span className="inline-flex items-center gap-1 text-card-foreground">
              <ChevronRight size={13} aria-hidden />
              {option.next.question}
            </span>
          )}
          {option.next && (
            <div className="ml-1.5 grid gap-2 border-0 border-l border-solid border-border py-1 pl-2">
              {option.next.options.map((child) => (
                <div
                  className="relative rounded-lg bg-card px-2 py-1.5 shadow-xs before:absolute before:top-1/2 before:right-full before:h-px before:w-2 before:bg-border"
                  key={child.label}
                >
                  <div className="flex gap-1 text-card-foreground">
                    {child.icon && (
                      <span aria-hidden className="shrink-0">
                        {child.icon}
                      </span>
                    )}
                    {child.label}
                    {child.pick && <span className="ml-auto text-trail-strong">Agent’s pick</span>}
                  </div>
                  {child.effects?.map((line, n) => (
                    <Consequence key={n} line={line} {...notes} />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </>
  );
}

function OptionContent({ option, index }: Pick<BranchProps, "option" | "index">) {
  return (
    <>
      {" "}
      <span
        aria-hidden
        className="grid size-4 shrink-0 place-items-center rounded-sm bg-muted text-[10px]"
      >
        {index + 1}
      </span>
      {option.icon && (
        <span aria-hidden className="shrink-0">
          {option.icon}
        </span>
      )}
      <span className="min-w-0 break-words">
        {option.label}
        {option.pick && (
          <span className="mt-1 flex items-center gap-1 text-xs text-trail-strong">
            <Check size={12} aria-hidden />
            Agent’s pick
          </span>
        )}
      </span>
    </>
  );
}
