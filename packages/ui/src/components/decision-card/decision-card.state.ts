/**
 * DecisionCard 的状态：折叠与焦点管理、当前问题分页、已作答集合（均支持受控）与读屏播报。
 */
import { useLayoutEffect, useMemo, useRef, useState, type FocusEvent } from "react";
import { DEFAULT_DECISION_CARD_LABELS, useControlled } from "./decision-card.model.js";
import type {
  DecisionAnswer,
  DecisionCardBaseProps,
  DecisionCardItem,
  DecisionCardLabels,
} from "./decision-card.types.js";

/** 折叠状态与焦点：展开、折叠、外部唤起与外部移除问题时把焦点放到合适的位置 */
function useCardFocus(id: string | undefined, props: DecisionCardBaseProps) {
  const [folded, setFolded] = useControlled(
    props.folded,
    props.defaultFolded ?? false,
    props.onFoldedChange,
  );
  const body = useRef<HTMLDivElement>(null);
  const request = useRef(false);
  const within = useRef(false);
  const previous = useRef({ id, reveal: props.reveal });
  const { reveal } = props;
  useLayoutEffect(() => {
    const showing = previous.current.reveal !== reveal;
    const removed =
      previous.current.id !== id && within.current && document.activeElement === document.body;
    previous.current = { id, reveal };
    if (showing && folded) {
      request.current = true;
      setFolded(false);
      return;
    }
    if ([showing, request.current, removed].includes(true)) {
      request.current = false;
      const target = folded ? "button" : '[role=option][tabindex="0"],input';
      body.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
    }
    // setFolded 每次渲染都是新函数，只在问题、折叠或唤起变化时运行
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [id, folded, reveal]);
  const toggle = () => {
    request.current = true;
    setFolded(!folded);
  };
  const requestFocus = () => {
    request.current = true;
  };
  const container = {
    ref: body,
    onFocusCapture: () => {
      within.current = true;
    },
    onBlurCapture: (event: FocusEvent<HTMLDivElement>) => {
      within.current = event.currentTarget.contains(event.relatedTarget);
    },
  };
  return { container, folded, toggle, requestFocus };
}

/** 已作答集合：外部移除的问题同时从集合中剔除，保持集合只含现存问题 */
function useAnswered(items: readonly DecisionCardItem[], props: DecisionCardBaseProps) {
  const [answered, setAnswered] = useControlled<readonly string[]>(
    props.answered,
    props.defaultAnswered ?? [],
    props.onAnsweredChange,
  );
  const open = useMemo(() => items.filter((d) => !answered.includes(d.id)), [items, answered]);
  return { answered, setAnswered, open };
}

export function useDecisions(items: readonly DecisionCardItem[], props: DecisionCardBaseProps) {
  const labels: DecisionCardLabels = useMemo(
    () => ({ ...DEFAULT_DECISION_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const { answered, setAnswered, open } = useAnswered(items, props);
  const [pageId, setPageId] = useControlled(
    props.activeId,
    props.defaultActiveId,
    props.onActiveIdChange as ((id: string | undefined) => void) | undefined,
  );
  const [announcement, announce] = useState("");
  const index = Math.max(
    0,
    open.findIndex((d) => d.id === pageId),
  );
  const decision = open[index];
  const focus = useCardFocus(decision?.id, props);
  const page = (by: number) => setPageId(open[(index + by + open.length) % open.length]!.id);
  const answer = (value: DecisionAnswer, name: string) => {
    if (!decision) return;
    if (open.length > 1) focus.requestFocus();
    setAnswered([...answered.filter((id) => items.some((d) => d.id === id)), decision.id]);
    const following = (open[index + 1] ?? open[index - 1])?.id;
    if (following) setPageId(following);
    announce(`${name}. ${labels.waiting(open.length - 1)}`);
    props.onDecide?.(decision.id, value);
  };
  const later = () => {
    if (!decision) return;
    focus.toggle();
    announce(`${labels.later}. ${labels.waiting(open.length)}`);
    props.onLater?.(decision.id);
  };
  return {
    labels,
    focus,
    decision,
    answer,
    announcement,
    header: { task: decision?.task, labels, index, count: open.length, page, later },
  };
}
