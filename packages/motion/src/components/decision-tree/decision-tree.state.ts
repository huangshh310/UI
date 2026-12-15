import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent } from "react";
import type {
  DecisionTreeProps,
  TreeDecisionChoice,
  TreeDecision,
  TreeQuestion,
} from "./decision-tree.types.js";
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
function branchOption(branch: TreeQuestion["options"][number] | undefined, child?: number) {
  return child === undefined ? branch : branch?.next?.options[child];
}
export function useTree({ decisions, ref, allowOther = true, onChoose }: DecisionTreeProps) {
  const state = useNavigation({ decisions, onChoose });
  const { job, question, edit, input, root, path, setPath, cancel, hover, step, peek } = state;
  const { select, selected } = useBranchSelection(state);
  function choose(index: number) {
    if (job.busy || !question) return;
    if (selected !== undefined) select(selected, index);
    else if (allowOther && index === question.options.length) edit("");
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
    shortcuts(e, { cancel: escape, step, peek, send, choose });

  return { ...state, select, selected, send, onKeyDownCapture };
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
