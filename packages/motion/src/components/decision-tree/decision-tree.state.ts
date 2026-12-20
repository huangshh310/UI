import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent } from "react";
import type {
  DecisionTreeBaseProps,
  DecisionTreeItem,
  DecisionTreeLabels,
  TreeDecisionChoice,
  TreeQuestion,
} from "./decision-tree.types.js";

export const DEFAULT_DECISION_TREE_LABELS: DecisionTreeLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待处理决策",
  title: "待决策项",
  waitingCount: (count) => `${count} 项待处理`,
  pagerPosition: (current, total) => `${current} / ${total}`,
  previousDecision: "上一项决策",
  nextDecision: "下一项决策",
  riskHigh: "高风险",
  riskMedium: "中风险",
  agentPick: "推荐方案",
  agentNote: "智能体说明",
  followUpCount: (count) => `${count} 个选项`,
  otherTrigger: "自定义指令…",
  otherAria: "输入自定义指令",
  otherPlaceholder: "告诉智能体你想改用什么处理方式…",
  send: "发送",
  sending: "发送中…",
  sentReceipt: (name) => `${name} · 已发送`,
  submitError: "发送失败，请重试。",
  hintPick: "选择分支",
  hintThen: "继续选择",
  hintNext: "下一项",
  allResolved: "全部决策已处理完成",
};

interface Receipt {
  name: string;
  answer?: string;
}

interface UseQueueOptions {
  decisions: readonly DecisionTreeItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
}

function useQueue({ decisions, activeId, defaultActiveId, onActiveIdChange }: UseQueueOptions) {
  const [order, setOrder] = useState(() => decisions.map((d) => d.id));
  const [removed, mark] = useState<string[]>([]);
  const current = new Map(decisions.map((d) => [d.id, d]));
  const kept = removed.filter((id) => current.has(id));
  if (kept.length !== removed.length) mark(kept);
  const ids = order.filter((id) => current.has(id) && !removed.includes(id));
  for (const id of current.keys()) if (!removed.includes(id) && !ids.includes(id)) ids.push(id);
  if (ids.length !== order.length || ids.some((id, i) => id !== order[i])) setOrder(ids);
  const [innerKey, setInnerKey] = useState<string | undefined>(defaultActiveId);
  const selectedKey = activeId ?? innerKey;
  const index = Math.max(0, ids.indexOf(selectedKey ?? ""));
  const id = ids[index];
  function step(by: number) {
    if (ids.length === 0) return;
    const nextId = ids[(index + by + ids.length) % ids.length];
    if (nextId === undefined) return;
    if (activeId === undefined) setInnerKey(nextId);
    onActiveIdChange?.(nextId);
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
  decision: DecisionTreeItem | undefined,
  choose: DecisionTreeBaseProps["onChoose"],
  submitErrorLabel: string,
  done: (id: string) => void,
) {
  const [busy, wait] = useState(false);
  const lock = useRef(false);
  const [receipt, record] = useState<Receipt>();
  const [error, report] = useState("");
  async function submit(choice: TreeDecisionChoice) {
    if (!decision || !choose || lock.current) return;
    lock.current = true;
    wait(true);
    report("");
    const name = "other" in choice ? choice.other : choice.option.label;
    try {
      const answer = await choose(decision, choice);
      record({ name, answer: answer || undefined });
      done(decision.id);
    } catch (reason) {
      report(reason instanceof Error ? reason.message : submitErrorLabel);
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

function resolvePath(decision: DecisionTreeItem | undefined, path: number[]) {
  let question: TreeQuestion | undefined = decision;
  for (const index of path) question = question?.options[index]?.next;
  return question ?? decision;
}

interface UseTreeArgs {
  decisions: readonly DecisionTreeItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  onChoose?: DecisionTreeBaseProps["onChoose"];
  allowOther: boolean;
  submitErrorLabel: string;
}

function useNavigation(args: UseTreeArgs) {
  const queue = useQueue(args);
  const { decision } = queue;
  const [path, setPath] = useState<number[]>([]);
  const controls = useBranchControls();
  const { edit, hover, note } = controls;
  const job = useSubmit(decision, args.onChoose, args.submitErrorLabel, queue.done);
  const question = resolvePath(decision, path.slice(0, -1));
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

function branchOption(branch: TreeQuestion["options"][number] | undefined, child?: number) {
  return child === undefined ? branch : branch?.next?.options[child];
}

function useBranchSelection({
  job,
  question,
  path,
  setPath,
  cancel,
  root,
}: ReturnType<typeof useNavigation>) {
  const request = useRef(false);
  const selected = path.at(-1);
  function select(parent: number, child?: number) {
    if (job.busy || !question) return;
    const branch = question.options[parent];
    const option = branchOption(branch, child);
    if (!option) return;
    cancel();
    const route = path.slice(0, -1);
    route.push(parent);
    if (child !== undefined) route.push(child);
    if (option.next) {
      if (route.length === path.length && selected === parent) {
        setPath(path.slice(0, -1));
        return;
      }
      request.current = true;
      setPath(route);
      return;
    }
    const index = route[route.length - 1]!;
    void job.submit(route.length > 1 ? { option, index, path: route } : { option, index });
  }
  useEffect(() => {
    if (request.current) {
      root.current
        ?.querySelector<HTMLButtonElement>("[data-selected-branch] [data-tree-child]")
        ?.focus();
      request.current = false;
    }
  });
  return { select, selected };
}

export function useTree(args: UseTreeArgs, handleRef?: DecisionTreeBaseProps["ref"]) {
  const { allowOther, onChoose } = args;
  const canOther = allowOther && Boolean(onChoose);
  const state = useNavigation(args);
  const { job, question, edit, input, root, path, setPath, cancel, hover, step, peek } = state;
  const { select, selected } = useBranchSelection(state);
  function choose(index: number) {
    if (job.busy || !question) return;
    if (selected !== undefined) select(selected, index);
    else if (canOther && index === question.options.length) edit("");
    else select(index);
  }
  function escape() {
    if (job.busy) return;
    if (state.other === undefined && !state.flag && selected !== undefined) {
      setPath(path.slice(0, -1));
      root.current?.querySelectorAll<HTMLButtonElement>("[data-tree-option]")[selected]?.focus();
    }
    cancel();
  }
  function send() {
    const text = input.current?.value.trim();
    if (text) void job.submit({ other: text });
  }

  useImperativeHandle(handleRef, () => ({
    hover,
    choose,
    setOther: edit,
    send,
    next: () => step(1),
    previous: () => step(-1),
    peek,
  }));
  const onKeyDownCapture = (e: KeyboardEvent<HTMLDivElement>) =>
    shortcuts(e, { cancel: escape, step, peek, send, choose });

  return { ...state, canOther, select, selected, send, onKeyDownCapture };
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
    ).filter(
      (button) => !button.checkVisibility || button.checkVisibility({ visibilityProperty: true }),
    );
    const current = flags.findIndex((n) => n.dataset.treeNote === flag);
    const next = flags[(current + 1) % flags.length];
    next?.focus();
    note(next?.dataset.treeNote);
  }
  return { other, edit, active, hover, input, root, flag, note, peek };
}
