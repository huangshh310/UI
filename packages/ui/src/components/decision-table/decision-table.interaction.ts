/**
 * DecisionTable 的规则行键盘导航与浮层交互。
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

export function useRuleInteraction(rootRef: RefObject<HTMLElement | null>, count: number) {
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [tabStop, setTabStop] = useState(0);
  const activeOpen = openIndex !== null && openIndex < count ? openIndex : null;
  const safeTabStop = Math.min(tabStop, Math.max(0, count - 1));
  const close = useCallback(() => setOpenIndex(null), []);
  useOutsideClose(rootRef, activeOpen, close);
  const activate = useCallback((index: number) => {
    setOpenIndex((previous) => (previous === index ? null : index));
    setTabStop(index);
  }, []);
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
    if (action === "activate") {
      activate(index);
      return;
    }
    if (action === "escape") {
      if (activeOpen !== null) setOpenIndex(null);
      return;
    }
    const next = Math.min(Math.max(action, 0), Math.max(0, count - 1));
    setTabStop(next);
    if (activeOpen !== null) setOpenIndex(next);
    rowRefs.current[next]?.focus();
  };
  return { activeOpen, activate, handleKeyDown, safeTabStop, focusRow, registerRow };
}
