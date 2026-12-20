import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type {
  ApprovalCardProps,
  ApprovalDenyReason,
  ApprovalStatus,
} from "./approval-card.types.js";

function useApprovalStatus(
  controlled: ApprovalStatus | undefined,
  initial: ApprovalStatus,
  onChange: ((status: ApprovalStatus) => void) | undefined,
  root: RefObject<HTMLFieldSetElement | null>,
  row: RefObject<HTMLDivElement | null>,
) {
  const [inner, setInner] = useState<ApprovalStatus>(initial);
  const focusRow = useRef(false);
  const status = controlled ?? inner;
  const settle = useCallback(
    (next: ApprovalStatus) => {
      focusRow.current = Boolean(root.current?.contains(document.activeElement));
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange, root],
  );
  useEffect(() => {
    if (status === "pending" || !focusRow.current) return;
    focusRow.current = false;
    row.current?.focus({ preventScroll: true });
  }, [status, row]);
  return { status, pending: status === "pending", settle };
}
function useApprovalSubmit(
  always: boolean,
  onApprove: ApprovalCardProps["onApprove"],
  settle: (next: ApprovalStatus) => void,
) {
  const [busy, setBusy] = useState(false);
  const approve = useCallback(async () => {
    const result = onApprove?.({ always });
    if (result instanceof Promise) {
      setBusy(true);
      try {
        await result;
      } catch {
        return;
      } finally {
        setBusy(false);
      }
    }
    settle("approved");
  }, [always, onApprove, settle]);
  return { busy, approve };
}
function useApprovalEvents(input: {
  root: RefObject<HTMLFieldSetElement | null>;
  pending: boolean;
  busy: boolean;
  paused: (value: boolean) => void;
  approve: () => Promise<void>;
  deny: (reason: ApprovalDenyReason) => void;
}) {
  const { root, pending, busy, paused, approve, deny } = input;
  const latest = useRef({ pending, busy });
  useEffect(() => {
    latest.current = { pending, busy };
  }, [pending, busy]);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const enter = () => paused(true),
      leave = () => paused(false);
    const key = (event: KeyboardEvent) => {
      if (!latest.current.pending || latest.current.busy) return;
      if (event.key === "Escape") {
        event.preventDefault();
        deny("user");
      }
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        void approve();
      }
    };
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("focusin", enter);
    element.addEventListener("focusout", leave);
    element.addEventListener("keydown", key);
    return () => {
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("focusin", enter);
      element.removeEventListener("focusout", leave);
      element.removeEventListener("keydown", key);
    };
  }, [root, paused, approve, deny]);
}
export function useApprovalDecision(
  input: ApprovalCardProps,
  root: RefObject<HTMLFieldSetElement | null>,
  row: RefObject<HTMLDivElement | null>,
) {
  const [always, setAlways] = useState(false);
  const [paused, setPaused] = useState(false);
  const { status, pending, settle } = useApprovalStatus(
    input.status,
    input.defaultStatus ?? "pending",
    input.onStatusChange,
    root,
    row,
  );
  const { onDeny, onExpire } = input;
  const { busy, approve } = useApprovalSubmit(always, input.onApprove, settle);
  const deny = useCallback(
    (reason: ApprovalDenyReason) => {
      settle("denied");
      onDeny?.({ reason });
    },
    [settle, onDeny],
  );
  useApprovalEvents({ root, pending, busy, paused: setPaused, approve, deny });
  const timeout = useCallback(() => {
    onExpire?.();
    deny("timeout");
  }, [onExpire, deny]);
  return {
    status,
    pending,
    busy,
    always,
    setAlways,
    paused,
    timeout,
    actions: { approve: () => void approve(), denyUser: () => deny("user") },
  };
}
