"use client";

/**
 * AgentInbox 的交互状态：视图与展开（受控 / 非受控）、业务动作的确认徽标、换栏滑入动画与实时时长。
 * 任务状态完全来自 data：批准、拒绝、重试只回调使用者，由使用者更新数据完成换栏，组件不模拟业务结果。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLiveNow } from "../live-clock/index.js";
import type {
  AgentInboxBaseProps,
  AgentInboxStatus,
  AgentInboxTask,
  AgentInboxTaskAction,
  AgentInboxView,
} from "./agent-inbox.types.js";

/** 卡片操作以任务 id 为参数；未提供对应回调的动作为 undefined，卡片不渲染其入口 */
export interface AgentInboxActions {
  onToggleSteps: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onRetry?: (id: string) => void;
  onOpen?: (id: string) => void;
}

export type AgentInboxDecision = "approve" | "reject";

/** 确认徽标停留时长 */
export const AGENT_INBOX_CONFIRM_MS = 480;
/** 换栏滑入动画清理时长 */
export const AGENT_INBOX_ENTER_MS = 420;

/** 定时器池：确认与滑入动画的延迟回调统一注册，卸载时全部清理 */
const useTimerPool = () => {
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => clearTimeout(id));
    };
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((item) => item !== id);
      fn();
    }, ms);
    timers.current.push(id);
  }, []);
};

type Schedule = ReturnType<typeof useTimerPool>;

const useControllable = <T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value ?? inner, set] as const;
};

/** data 中任务状态发生变化（例如使用者在批准回调里把任务标为 done）时播放滑入动画 */
const useEnteringIds = (tasks: AgentInboxTask[], schedule: Schedule) => {
  const previous = useRef(new Map<string, AgentInboxStatus>());
  const [entering, setEntering] = useState<string[]>([]);
  useEffect(() => {
    const changed = tasks
      .filter((task) => {
        const before = previous.current.get(task.id);
        return before !== undefined && before !== task.status;
      })
      .map((task) => task.id);
    previous.current = new Map(tasks.map((task) => [task.id, task.status]));
    if (changed.length === 0) return;
    setEntering((prev) => [...new Set([...prev, ...changed])]);
    schedule(
      () => setEntering((prev) => prev.filter((id) => !changed.includes(id))),
      AGENT_INBOX_ENTER_MS,
    );
  }, [tasks, schedule]);
  return entering;
};

/** 业务回调完成后显示确认徽标；回调返回的 Promise 失败时不显示，错误由使用者自行处理 */
const useDecisions = (schedule: Schedule) => {
  const [confirming, setConfirming] = useState<Record<string, AgentInboxDecision>>({});
  const bind = (kind: AgentInboxDecision, action: AgentInboxTaskAction | undefined) =>
    action &&
    ((id: string) => {
      void Promise.resolve(action(id)).then(
        () => {
          setConfirming((prev) => ({ ...prev, [id]: kind }));
          schedule(() => setConfirming(({ [id]: _done, ...rest }) => rest), AGENT_INBOX_CONFIRM_MS);
        },
        () => undefined,
      );
    });
  return { confirming, bind };
};

const useResolvedTasks = (tasks: AgentInboxTask[], formatElapsed: (seconds: number) => string) => {
  const hasLive = tasks.some((task) => task.status === "running" && task.startedAt !== undefined);
  const now = useLiveNow(hasLive);
  return useMemo(
    () =>
      tasks.map((task) =>
        task.status !== "running" || task.startedAt === undefined || now === undefined
          ? task
          : {
              ...task,
              elapsed: formatElapsed(Math.max(0, Math.floor((now - task.startedAt) / 1000))),
            },
      ),
    [tasks, now, formatElapsed],
  );
};

export const useAgentInbox = (
  tasks: AgentInboxTask[],
  props: AgentInboxBaseProps,
  formatElapsed: (seconds: number) => string,
) => {
  const schedule = useTimerPool();
  const [view, setView] = useControllable<AgentInboxView>(
    props.view,
    props.defaultView ?? "board",
    props.onViewChange,
  );
  const [expanded, setExpanded] = useControllable(
    props.expanded,
    props.defaultExpanded ?? [],
    props.onExpandedChange,
  );
  const entering = useEnteringIds(tasks, schedule);
  const { confirming, bind } = useDecisions(schedule);
  const resolved = useResolvedTasks(tasks, formatElapsed);

  const actions: AgentInboxActions = {
    onToggleSteps: (id) =>
      setExpanded(
        expanded.includes(id) ? expanded.filter((item) => item !== id) : [...expanded, id],
      ),
    onApprove: bind("approve", props.onApprove),
    onReject: bind("reject", props.onReject),
    onRetry: props.onRetryTask && ((id) => void props.onRetryTask?.(id)),
    onOpen: props.onOpen,
  };

  return { resolved, expanded, confirming, entering, actions, view, setView };
};
