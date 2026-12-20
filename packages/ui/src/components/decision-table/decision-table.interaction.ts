/**
 * DecisionTable 的规则行键盘导航与浮层交互（支持受控与非受控打开状态）。
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";

type RowAction = number | "activate" | "escape" | null;

function rowAction(key: string, index: number, count: number): RowAction {
  if (key === "ArrowDown") return Math.min(index + 1, count - 1);
  if (key === "ArrowUp") return Math.max(index - 1, 0);
  if (key === "Home") return 0;
  if (key === "End") return Math.max(0, count - 1);
  if (key === "Enter" || key === " ") return "activate";
  if (key === "Escape") return "escape";
  return null;
}

function useOutsideClose(
  rootRef: RefObject<HTMLElement | null>,
  activeOpen: number | null,
  close: () => void,
) {
  useEffect(() => {
    if (activeOpen === null) return;
    const handle = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      const inside = target instanceof Element && target.closest("[data-row], [data-detail-card]");
      if (rootRef.current?.contains(target) && inside) return;
      close();
    };
    document.addEventListener("pointerdown", handle);
    return () => document.removeEventListener("pointerdown", handle);
  }, [activeOpen, close, rootRef]);
}

export interface RuleInteractionOptions {
  rootRef: RefObject<HTMLElement | null>;
  count: number;
  openRule?: number | null;
  defaultOpenRule?: number | null;
  onOpenRuleChange?: (index: number | null) => void;
}

function useOpenState(
  count: number,
  openRule: number | null | undefined,
  defaultOpenRule: number | null,
  onOpenRuleChange?: (index: number | null) => void,
) {
  const [innerOpen, setInnerOpen] = useState<number | null>(defaultOpenRule);
  const rawOpen = openRule !== undefined ? openRule : innerOpen;
  const activeOpen = rawOpen !== null && rawOpen >= 0 && rawOpen < count ? rawOpen : null;
  const setOpen = useCallback(
    (next: number | null) => {
      if (openRule === undefined) setInnerOpen(next);
      onOpenRuleChange?.(next);
    },
    [openRule, onOpenRuleChange],
  );
  return { activeOpen, setOpen };
}

export function useRuleInteraction({
  rootRef,
  count,
  openRule,
  defaultOpenRule = null,
  onOpenRuleChange,
}: RuleInteractionOptions) {
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [tabStop, setTabStop] = useState(0);
  const { activeOpen, setOpen } = useOpenState(count, openRule, defaultOpenRule, onOpenRuleChange);
  const safeTabStop = Math.min(tabStop, Math.max(0, count - 1));
  const close = useCallback(() => setOpen(null), [setOpen]);
  useOutsideClose(rootRef, activeOpen, close);

  const activate = useCallback(
    (index: number) => {
      setOpen(activeOpen === index ? null : index);
      setTabStop(index);
    },
    [activeOpen, setOpen],
  );
  const focusRow = (index: number) => {
    const next = Math.min(Math.max(index, 0), Math.max(0, count - 1));
    setTabStop(next);
    rowRefs.current[next]?.focus();
  };
  const registerRow = useCallback((index: number, node: HTMLDivElement | null) => {
    rowRefs.current[index] = node;
  }, []);
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
    const action = rowAction(event.key, index, count);
    if (action === null) return;
    event.preventDefault();
    if (action === "activate") return activate(index);
    if (action === "escape") {
      if (activeOpen !== null) setOpen(null);
      return;
    }
    const next = Math.min(Math.max(action, 0), Math.max(0, count - 1));
    setTabStop(next);
    if (activeOpen !== null) setOpen(next);
    rowRefs.current[next]?.focus();
  };
  return { activeOpen, activate, handleKeyDown, safeTabStop, focusRow, registerRow };
}
