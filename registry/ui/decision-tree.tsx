// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowUp, Bot, Check, ChevronLeft, ChevronRight, GitFork } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export const decisionTreeVariants =
  "@container/tree mx-auto box-border w-full max-w-[756px] min-w-0 font-sans text-[13px] leading-[18px] text-card-foreground [&_*]:box-border";
export const branchAction =
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent p-1 text-left font-[inherit] text-inherit outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default";
export const branchBox = "relative min-w-0 rounded-lg bg-card shadow-sm ring-1 ring-border/50";
export const branchLine =
  "relative grid min-w-0 items-center gap-2 py-1.5 pl-5 before:absolute before:top-5 before:left-0 before:h-px before:w-5 before:bg-muted-foreground/45 @min-[640px]/tree:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @min-[640px]/tree:gap-6 @min-[640px]/tree:before:top-1/2";
export type TreeDecisionText =
  string | readonly (string | { text: string; note: string; source?: string })[];
export interface TreeDecisionOption {
  label: string;
  icon?: ReactNode;
  effects?: readonly TreeDecisionText[];
  pick?: boolean;
  next?: TreeQuestion;
}
export interface TreeQuestion {
  question: string;
  options: readonly TreeDecisionOption[];
}
export interface TreeDecision extends TreeQuestion {
  id: string;
  agent: string;
  context?: string;
  model?: string;
  icon?: ReactNode;
  risk?: "high" | "medium" | "low";
}
export type TreeDecisionChoice =
  { index: number; option: TreeDecisionOption; path?: readonly number[] } | { other: string };
export interface DecisionTreeHandle {
  hover: (index: number | null) => void;
  choose: (index: number) => void;
  setOther: (text: string) => void;
  send: () => void;
  next: () => void;
  previous: () => void;
  peek: () => void;
}
export interface DecisionTreeProps extends Omit<ComponentProps<"div">, "ref" | "children"> {
  decisions: readonly TreeDecision[];
  onChoose?: (
    decision: TreeDecision,
    choice: TreeDecisionChoice,
  ) => string | void | Promise<string | void>;
  ref?: Ref<DecisionTreeHandle>;
  allowOther?: boolean;
}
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
function Branch({ option, index, active, hover, choose, busy, ...notes }: BranchProps) {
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
function Instruction({ index, input, other, busy, edit, send }: OtherProps) {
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
interface Receipt {
  name: string;
  answer?: string;
}
function useQueue(decisions: readonly TreeDecision[]) {
  const [order, setOrder] = useState(() => decisions.map((d) => d.id));
  const [removed, mark] = useState<string[]>([]);
  const current = new Map(decisions.map((d) => [d.id, d]));
  const kept = removed.filter((id) => current.has(id));
  if (kept.length !== removed.length) mark(kept);
  const ids = order.filter((id) => current.has(id) && !removed.includes(id));
  for (const id of current.keys()) if (!removed.includes(id) && !ids.includes(id)) ids.push(id);
  if (ids.length !== order.length || ids.some((id, i) => id !== order[i])) setOrder(ids);
  const [key, select] = useState<string>();
  const index = Math.max(0, ids.indexOf(key ?? ""));
  const id = ids[index];
  function step(by: number) {
    select(ids[(index + by + ids.length) % ids.length]);
  }
  function done(completed: string) {
    mark((old) => [...old, completed]);
  }
  return {
    decision: id === undefined ? undefined : current.get(id),
    count: ids.length,
    index,
    step,
    done,
  };
}
function useSubmit(
  decision: TreeDecision | undefined,
  choose: DecisionTreeProps["onChoose"],
  done: (id: string) => void,
) {
  const [busy, wait] = useState(false);
  const lock = useRef(false);
  const [receipt, record] = useState<Receipt>();
  const [error, report] = useState("");
  async function submit(choice: TreeDecisionChoice) {
    if (!decision || lock.current) return;
    lock.current = true;
    wait(true);
    report("");
    const name = "other" in choice ? choice.other : choice.option.label;
    try {
      const answer = await choose?.(decision, choice);
      record({ name, answer: answer || undefined });
      done(decision.id);
    } catch (reason) {
      report(reason instanceof Error ? reason.message : "Could not send. Try again.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return { busy, receipt, error, submit, clear: () => report("") };
}
interface TreeKeys {
  cancel: () => void;
  step: (n: number) => void;
  peek: () => void;
  choose: (n: number) => void;
  send: () => void;
}
function shortcuts(e: KeyboardEvent<HTMLDivElement>, actions: TreeKeys) {
  if ([e.nativeEvent.isComposing, e.ctrlKey, e.metaKey, e.altKey].includes(true)) return;
  const key = e.key.toLowerCase();
  const field = e.target instanceof HTMLTextAreaElement;
  if (key === "escape") actions.cancel();
  else if (field) {
    if (key !== "enter" || e.shiftKey) return;
    actions.send();
  } else if (key === "f") actions.peek();
  else if (["arrowright", "j"].includes(key)) actions.step(1);
  else if (["arrowleft", "k"].includes(key)) actions.step(-1);
  else if (Number(key) > 0) actions.choose(Number(key) - 1);
  else return;
  e.preventDefault();
}
function resolvePath(decision: TreeDecision | undefined, path: number[]) {
  let question: TreeQuestion | undefined = decision;
  for (const index of path) question = question?.options[index]?.next;
  return question ?? decision;
}
function useNavigation({ decisions, onChoose }: DecisionTreeProps) {
  const queue = useQueue(decisions);
  const { decision } = queue;
  const [path, setPath] = useState<number[]>([]);
  const controls = useBranchControls();
  const { edit, hover, note } = controls;
  const job = useSubmit(decision, onChoose, queue.done);
  const question = resolvePath(decision, path);
  const [last, remember] = useState(decision?.id);
  if (last !== decision?.id) {
    remember(decision?.id);
    setPath([]);
    edit(undefined);
    hover(null);
    note(undefined);
  }
  function cancel() {
    if (!job.busy) {
      edit(undefined);
      note(undefined);
      hover(null);
      job.clear();
    }
  }
  function step(n: number) {
    if (job.busy) return;
    cancel();
    setPath([]);
    queue.step(n);
  }
  return {
    queue,
    decision,
    path,
    setPath,
    ...controls,
    job,
    question,
    cancel,
    step,
  };
}
function useTree({ decisions, ref, allowOther = true, onChoose }: DecisionTreeProps) {
  const state = useNavigation({ decisions, onChoose });
  const { job, question, edit, input, root, path, setPath, cancel, hover, step, peek } = state;
  const request = useRef(false);
  function choose(index: number) {
    if (job.busy || !question) return;
    const option = question.options[index];
    if (!option) {
      if (allowOther && index === question.options.length) edit("");
      return;
    }
    cancel();
    if (option.next) {
      request.current = true;
      setPath([...path, index]);
      return;
    }
    void job.submit(path.length ? { option, index, path: [...path, index] } : { option, index });
  }
  function send() {
    const text = input.current?.value.trim();
    if (text) void job.submit({ other: text });
  }

  useImperativeHandle(ref, () => ({
    hover,
    choose,
    setOther: edit,
    send,
    next: () => step(1),
    previous: () => step(-1),
    peek,
  }));
  const onKeyDownCapture = (e: KeyboardEvent<HTMLDivElement>) =>
    shortcuts(e, { cancel, step, peek, send, choose });

  useEffect(() => {
    if (request.current) {
      root.current?.querySelector<HTMLButtonElement>("[data-tree-option]")?.focus();
      request.current = false;
    }
  });
  return { ...state, choose, send, onKeyDownCapture };
}

function useBranchControls() {
  const [other, edit] = useState<string>();
  const [active, hover] = useState<number | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [flag, note] = useState<string>();
  useEffect(() => {
    if (other !== undefined) input.current?.focus();
  }, [other]);
  function peek() {
    const flags = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>("[data-tree-note]") ?? [],
    );
    const current = flags.findIndex((n) => n.dataset.treeNote === flag);
    const next = flags[(current + 1) % flags.length];
    next?.focus();
    note(next?.dataset.treeNote);
  }
  return { other, edit, active, hover, input, root, flag, note, peek };
}
function QuestionCard({ decision, question }: { decision: TreeDecision; question: string }) {
  const { risk, model, context, agent, icon } = decision;
  return (
    <div
      className={cn(
        branchBox,
        "p-3.5 after:absolute after:top-1/2 after:left-full after:hidden after:h-px after:w-5 after:bg-border @min-[640px]/tree:after:block",
      )}
    >
      {risk && risk !== "low" && (
        <span
          className={cn(
            "absolute bottom-full left-0 mb-2 inline-block rounded-md px-1.5 py-0.5 text-xs capitalize",
            risk === "high" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning",
          )}
        >
          {risk} risk
        </span>
      )}
      <div className="mb-2 flex items-center gap-1.5">
        {icon ?? <Bot aria-hidden size={15} />}
        <span className="min-w-0 truncate font-medium">{agent}</span>
      </div>
      {model && <div className="mb-2 text-xs text-muted-foreground">{model}</div>}
      <strong className="block font-medium break-words">{question}</strong>
      <div className="mt-1.5 text-xs break-words text-muted-foreground">{context}</div>
    </div>
  );
}
interface NavProps {
  title: string;
  count: number;
  index: number;
  step: (n: number) => void;
  busy: boolean;
}
function TreeNav({ title, count, index, step, busy }: NavProps) {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-2">
      <GitFork aria-hidden size={15} className="text-trail-strong" />
      <span className="font-medium">{title}</span>
      <span className="mr-auto text-xs text-muted-foreground">{count} waiting for you</span>
      {count > 1 && (
        <>
          <button
            type="button"
            disabled={busy}
            className={branchAction}
            aria-label="Previous decision"
            onClick={() => step(-1)}
          >
            <ChevronLeft size={15} />
          </button>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            {Array.from({ length: count }, (_, i) => (
              <span
                key={i}
                aria-hidden
                className={cn("size-1.5 rounded-full bg-border", i === index && "bg-foreground")}
              />
            ))}
            {index + 1} of {count}
          </span>
          <button
            type="button"
            disabled={busy}
            className={branchAction}
            aria-label="Next decision"
            onClick={() => step(1)}
          >
            <ChevronRight size={15} />
          </button>
        </>
      )}
    </div>
  );
}
export function DecisionTree({
  decisions,
  allowOther = true,
  onChoose,
  title = "Decisions",
  ref,
  className,
  ...props
}: DecisionTreeProps) {
  const state = useTree({ decisions, allowOther, onChoose, ref });
  const { root, queue, question, decision, job, step, path, onKeyDownCapture } = state;
  const reduced = useReducedMotion();
  return (
    <div
      {...props}
      ref={root}
      className={cn(decisionTreeVariants, className)}
      data-slot="decision-tree"
      onKeyDownCapture={onKeyDownCapture}
    >
      <TreeNav {...queue} title={title} step={step} busy={job.busy} />
      {decision && question && (
        <motion.div
          key={decision.id + ":" + path.length}
          initial={false}
          animate={{ y: reduced ? 0 : [6, 0] }}
          className="grid min-w-0 items-center gap-5 @min-[640px]/tree:grid-cols-[27%_1fr]"
        >
          <QuestionCard decision={decision} question={question.question} />
          <div className="ml-2 min-w-0 border-0 border-l border-solid border-muted-foreground/45 @min-[640px]/tree:ml-0">
            {question.options.map((option, index) => (
              <Branch key={index} {...state} busy={job.busy} option={option} index={index} />
            ))}
            {allowOther && (
              <Instruction {...state} busy={job.busy} index={question.options.length} />
            )}
          </div>
        </motion.div>
      )}
      {question && (
        <div className="mt-4 text-xs text-muted-foreground">
          Pick a branch　1 – {question.options.length + Number(allowOther)}　·　next →
        </div>
      )}
      <TreeResult {...job} />
    </div>
  );
}

function TreeResult(job: {
  error: string;
  busy: boolean;
  receipt?: { name: string; answer?: string };
}) {
  return (
    <>
      {" "}
      {job.error && (
        <div role="alert" className="mt-3 text-destructive">
          {job.error}
        </div>
      )}
      <output className="mt-3 block text-xs text-muted-foreground">
        {job.busy
          ? "Sending…"
          : job.receipt && (
              <>
                <span>{job.receipt.name} · Sent</span>
                <span className="mt-1 block text-card-foreground">{job.receipt.answer}</span>
              </>
            )}
      </output>
    </>
  );
}
