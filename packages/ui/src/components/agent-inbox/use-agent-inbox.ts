"use client";

/**
 * AgentInbox 的状态与操作绑定：状态覆盖、步骤展开、迁移动画与实时时长。
 * 批准 / 拒绝先进入短暂确认态，再以滑入动画落入已完成分栏；重试移回运行中。
 */
import { useEffect, useRef, useState } from "react";
import type { AgentInboxStatus, AgentInboxTask, AgentInboxView } from "./agent-inbox.types.js";
import { useLiveNow } from "../live-clock/index.js";

/** 卡片操作以任务 id 为参数，由状态钩子统一绑定状态迁移 */
export interface AgentInboxActions {
  onToggleSteps: (id: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onRetry: (id: string) => void;
  onOpen: (id: string) => void;
}

interface AgentInboxCallbacks {
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onRetry?: (id: string) => void;
  onOpen?: (id: string) => void;
}

/** 确认徽标停留时长；之后卡片换栏并播放滑入动画 */
export const AGENT_INBOX_CONFIRM_MS = 480;
/** 滑入动画清理时长 */
export const AGENT_INBOX_ENTER_MS = 420;

const resolveElapsed = (task: AgentInboxTask, now: number | undefined): string | undefined => {
  if (task.status !== "running" || task.startedAt === undefined || now === undefined) {
    return task.elapsed;
  }
  const total = Math.max(0, Math.floor((now - task.startedAt) / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
};

/** 定时器池：迁移与确认动画的延迟回调统一注册，卸载时全部清理 */
const useTimerPool = () => {
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => clearTimeout(id));
    };
  }, []);
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((item) => item !== id);
      fn();
    }, ms);
    timers.current.push(id);
  };
};

const useInboxActions = ({
  setExpanded,
  migrate,
  confirmThenMove,
  callbacks,
}: {
  setExpanded: React.Dispatch<React.SetStateAction<string[]>>;
  migrate: (id: string, status: AgentInboxStatus) => void;
  confirmThenMove: (id: string, kind: "approve" | "reject", notify?: (id: string) => void) => void;
  callbacks: AgentInboxCallbacks;
}): AgentInboxActions => ({
  onToggleSteps: (id) =>
    setExpanded((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id])),
  onApprove: (id) => confirmThenMove(id, "approve", callbacks.onApprove),
  onReject: (id) => confirmThenMove(id, "reject", callbacks.onReject),
  onRetry: (id) => {
    callbacks.onRetry?.(id);
    migrate(id, "running");
  },
  onOpen: (id) => callbacks.onOpen?.(id),
});

export const useAgentInbox = (
  tasks: AgentInboxTask[],
  defaultView: AgentInboxView,
  callbacks: AgentInboxCallbacks,
) => {
  const [statuses, setStatuses] = useState<Record<string, AgentInboxStatus>>({});
  const [expanded, setExpanded] = useState<string[]>([]);
  const [confirming, setConfirming] = useState<Record<string, "approve" | "reject">>({});
  const [entering, setEntering] = useState<string[]>([]);
  const [innerView, setInnerView] = useState<AgentInboxView>(defaultView);
  const schedule = useTimerPool();

  const hasLive = tasks.some(
    (task) => (statuses[task.id] ?? task.status) === "running" && task.startedAt !== undefined,
  );
  const now = useLiveNow(hasLive);

  const resolved = tasks.map((task) => {
    const status = statuses[task.id] ?? task.status;
    return { ...task, status, elapsed: resolveElapsed({ ...task, status }, now) };
  });

  const migrate = (id: string, status: AgentInboxStatus) => {
    setEntering((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setStatuses((prev) => ({ ...prev, [id]: status }));
    schedule(() => setEntering((prev) => prev.filter((item) => item !== id)), AGENT_INBOX_ENTER_MS);
  };

  const confirmThenMove = (
    id: string,
    kind: "approve" | "reject",
    notify?: (id: string) => void,
  ) => {
    notify?.(id);
    setConfirming((prev) => ({ ...prev, [id]: kind }));
    schedule(() => {
      setConfirming((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      migrate(id, "done");
    }, AGENT_INBOX_CONFIRM_MS);
  };

  const actions = useInboxActions({
    setExpanded,
    migrate,
    confirmThenMove,
    callbacks,
  });

  return { resolved, expanded, confirming, entering, actions, innerView, setInnerView };
};
