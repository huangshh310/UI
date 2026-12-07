// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * 并行子代理监控列表：
 * 集成 ThinkingOrb 运行信标、顶栏进度条、角色徽章、可展开执行步骤轨与逐条/批量中止控制。
 */

import { ThinkingOrb } from "@/components/ui/thinking-orb";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, CircleSlash2, Square, X } from "lucide-react";
import { useState } from "react";

export const aiSubagentsContainerVariants = cva("w-full text-foreground", {
  variants: {
    variant: {
      card: "overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
      seamless: "bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const SUBAGENT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const SUBAGENTS_DEFAULT_ITEMS: AiSubagentItem[] = [
  {
    id: "sub-1",
    role: "Explore",
    task: "追踪会话创建链路",
    activity: '正在检索 "createSession"',
    status: "running",
    model: "Haiku 4.5",
    toolUses: 3,
    duration: "1.2s",
    steps: [
      {
        id: "s1",
        label: "读取 src/auth/session.ts",
        detail: "定位 Cookie 写入与 TTL 过期时间配置",
        status: "done",
      },
      {
        id: "s2",
        label: '搜索引用 "createSession"',
        detail: "已匹配 4 处登录与刷新调用入口",
        status: "running",
      },
    ],
  },
  {
    id: "sub-2",
    role: "Explore",
    task: "映射令牌刷新流程",
    activity: '正在检索 "/auth/refresh"',
    status: "running",
    model: "Haiku 4.5",
    toolUses: 2,
    duration: "0.9s",
    steps: [
      {
        id: "s3",
        label: "扫描 middleware/refresh.ts",
        detail: "检查并发刷新互斥锁与 401 重试竞态",
        status: "running",
      },
    ],
  },
  {
    id: "sub-3",
    role: "General",
    task: "排查近期鉴权变更",
    activity: "等待前序检索汇总",
    status: "queued",
    model: "Sonnet 4.5",
    steps: [
      {
        id: "s4",
        label: "等待前序探索结果汇总",
        detail: "将比对最近 10 次 auth 目录提交记录",
        status: "running",
      },
    ],
  },
];
export type AiSubagentStatus = "running" | "queued" | "completed" | "stopped" | "failed";

export type AiSubagentsVariant = "card" | "seamless";

export interface AiSubagentStep {
  id: string;
  label: string;
  detail?: string;
  status?: "running" | "done";
}

export interface AiSubagentItem {
  id: string;
  /** 子代理角色前缀（如 Explore / General / Review） */
  role: string;
  /** 当前子任务标题 */
  task: string;
  /** 当前动作或等待提示 */
  activity: string;
  /** 执行状态 */
  status: AiSubagentStatus;
  /** 模型名称标签（如 Haiku 4.5 / Sonnet 4.5） */
  model: string;
  /** 已调用工具次数 */
  toolUses?: number;
  /** 耗时（如 1.4s） */
  duration?: string;
  /** 展开后展示的轨迹步骤 */
  steps?: AiSubagentStep[];
  /** 完成后摘要 */
  summary?: string;
}

export interface AiSubagentsProps {
  /** 受控子代理列表；不传则使用内置演示数据 */
  agents?: AiSubagentItem[];
  /** 非受控初始子代理列表 */
  initialAgents?: AiSubagentItem[];
  /** 总耗时文本，默认 "1s" */
  elapsed?: string;
  /** 是否默认展开列表，默认 true */
  defaultOpen?: boolean;
  /** 容器视觉风格：带轻量卡片边框（card）或无框嵌入对话流（seamless） */
  variant?: AiSubagentsVariant;
  /** 停止单个子代理回调 */
  onStopAgent?: (agentId: string) => void;
  /** 停止全部运行中子代理回调 */
  onStopAll?: () => void;
  /** 自定义类名 */
  className?: string;
}
function StatusOrb({ status }: { status: AiSubagentStatus }) {
  if (status === "running") {
    return (
      <span
        aria-hidden="true"
        className="relative mt-1 inline-flex size-4 shrink-0 items-center justify-center"
      >
        <span className="absolute size-3 animate-ping rounded-full bg-emerald-500/25 motion-reduce:hidden" />
        <span className="relative size-2 rounded-full bg-emerald-500" />
      </span>
    );
  }
  if (status === "queued") {
    return (
      <span
        aria-hidden="true"
        className="mt-1 inline-flex size-4 shrink-0 items-center justify-center"
      >
        <span className="size-3 rounded-full border border-dashed border-muted-foreground/60" />
      </span>
    );
  }
  const badge =
    status === "completed"
      ? {
          cls: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/18 dark:text-emerald-400",
          icon: <Check className="size-2.5 stroke-[2.5]" />,
        }
      : status === "failed"
        ? {
            cls: "bg-destructive/12 text-destructive",
            icon: <X className="size-2.5 stroke-[2.5]" />,
          }
        : { cls: "text-muted-foreground", icon: <CircleSlash2 className="size-3.5" /> };
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full",
        badge.cls,
      )}
    >
      {badge.icon}
    </span>
  );
}

function SubagentDetails({ agent }: { agent: AiSubagentItem }) {
  if (!agent.steps?.length && !agent.summary) return null;
  return (
    <div className="mt-2.5 ml-[7.5px] space-y-2 border-l border-solid border-border/80 pl-4 text-xs dark:border-white/10">
      {agent.steps?.map((step) => (
        <div key={step.id} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-1.5 shrink-0 rounded-full",
                  step.status === "done"
                    ? "bg-emerald-500/80"
                    : "animate-pulse bg-foreground/60 motion-reduce:animate-none",
                )}
              />
              <p className="m-0 font-mono text-[11.5px] font-medium text-foreground/90">
                {step.label}
              </p>
            </div>
            {step.detail ? (
              <p className="m-0 mt-0.5 pl-3 text-[11.5px] leading-relaxed text-muted-foreground">
                {step.detail}
              </p>
            ) : null}
          </div>
          <span className="shrink-0 text-[10.5px] text-muted-foreground">
            {step.status === "done" ? "完成" : "进行中"}
          </span>
        </div>
      ))}
      {agent.summary ? (
        <p className="m-0 rounded-lg bg-muted/45 px-2.5 py-1.5 text-[11.5px] leading-relaxed text-muted-foreground dark:bg-white/[0.04]">
          {agent.summary}
        </p>
      ) : null}
    </div>
  );
}

interface SubagentRowButtonsProps {
  task: string;
  hasDetails: boolean;
  canStop: boolean;
  expanded: boolean;
  onToggle: () => void;
  onStop: () => void;
}

function SubagentRowButtons({
  task,
  hasDetails,
  canStop,
  expanded,
  onToggle,
  onStop,
}: SubagentRowButtonsProps) {
  return (
    <>
      {hasDetails ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-label={`${expanded ? "收起" : "展开"}子代理 ${task}`}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
            SUBAGENT_FOCUS_RING,
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-normal)",
              expanded && "rotate-180",
            )}
          />
        </button>
      ) : null}
      {canStop ? (
        <button
          type="button"
          onClick={onStop}
          aria-label={`停止子代理 ${task}`}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive",
            SUBAGENT_FOCUS_RING,
          )}
        >
          <Square className="size-2.5 fill-current" />
        </button>
      ) : null}
    </>
  );
}

function SubagentRowInfo({ agent }: { agent: AiSubagentItem }) {
  return (
    <div className="flex min-w-0 flex-1 items-start gap-2.5">
      <StatusOrb status={agent.status} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5 text-[13px] leading-snug">
          <span className="rounded bg-secondary/90 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground/80 dark:bg-white/10">
            {agent.role}
          </span>
          <span className="font-medium text-foreground">{agent.task}</span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate">{agent.activity}</span>
          {agent.duration ? (
            <span className="shrink-0 font-mono text-[10.5px] tabular-nums opacity-75">
              · {agent.duration}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface SubagentRowProps {
  agent: AiSubagentItem;
  expanded: boolean;
  onToggle: () => void;
  onStop: () => void;
}

function SubagentRow({ agent, expanded, onToggle, onStop }: SubagentRowProps) {
  const canStop = agent.status === "running" || agent.status === "queued";
  const hasDetails = Boolean(agent.steps?.length || agent.summary);

  return (
    <div className="rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/35 dark:hover:bg-white/[0.03]">
      <div className="flex items-start justify-between gap-3">
        <SubagentRowInfo agent={agent} />
        <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
          {agent.toolUses ? (
            <span className="hidden font-mono text-[10.5px] text-muted-foreground tabular-nums sm:inline">
              {agent.toolUses} 次工具调用
            </span>
          ) : null}
          <span className="rounded-md border border-solid border-border/80 bg-muted/50 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground/85 dark:border-white/10 dark:bg-white/[0.06]">
            {agent.model}
          </span>
          <SubagentRowButtons
            task={agent.task}
            hasDetails={hasDetails}
            canStop={canStop}
            expanded={expanded}
            onToggle={onToggle}
            onStop={onStop}
          />
        </div>
      </div>
      {expanded ? <SubagentDetails agent={agent} /> : null}
    </div>
  );
}
function getHeaderHeadline(running: number, done: number, total: number, hasActive: boolean) {
  if (running > 0) return `正在运行 ${running} 个子代理`;
  if (hasActive) return `队列中有 ${total - done} 个子代理`;
  return `已完成 ${done} / ${total} 个子代理`;
}

function HeaderRightControls(p: {
  elapsed: string;
  open: boolean;
  hasActive: boolean;
  onToggleOpen: () => void;
  onStopAll: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{p.elapsed}</span>
      <button
        type="button"
        onClick={p.onToggleOpen}
        aria-expanded={p.open}
        aria-label={p.open ? "折叠子代理列表" : "展开子代理列表"}
        className={cn(
          "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
          SUBAGENT_FOCUS_RING,
        )}
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-(--ui-duration-normal)",
            p.open && "rotate-180",
          )}
        />
      </button>
      {p.hasActive ? (
        <button
          type="button"
          onClick={p.onStopAll}
          className={cn(
            "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border/85 bg-background px-2 text-[11px] font-medium text-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/8 hover:text-destructive dark:border-white/12 dark:bg-white/[0.05]",
            SUBAGENT_FOCUS_RING,
          )}
        >
          <Square className="size-2 fill-current" aria-hidden="true" />
          全部停止
        </button>
      ) : null}
    </div>
  );
}

interface SubagentsHeaderProps {
  running: number;
  done: number;
  total: number;
  hasActive: boolean;
  elapsed: string;
  open: boolean;
  cardMode: boolean;
  onToggleOpen: () => void;
  onStopAll: () => void;
}

function SubagentsHeader(p: SubagentsHeaderProps) {
  const pct = p.total > 0 ? Math.round(((p.done + p.running * 0.35) / p.total) * 100) : 0;
  return (
    <div
      className={cn(
        "relative flex flex-wrap items-center justify-between gap-2 border-b border-solid border-border/75 dark:border-white/10",
        p.cardMode ? "bg-muted/25 px-4 py-3 dark:bg-white/[0.02]" : "pb-2.5",
      )}
    >
      <div className="flex items-center gap-2 text-xs">
        <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
          <ThinkingOrb
            size={18}
            variant="minimal"
            state={p.running > 0 ? "working" : "breathing"}
            speed={p.running > 0 ? 1.15 : 0.35}
            paused={p.running === 0}
          />
        </span>
        <span className="font-medium text-foreground">
          {getHeaderHeadline(p.running, p.done, p.total, p.hasActive)}
        </span>
        <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums dark:bg-white/[0.07]">
          已完成 {p.done} / {p.total}
        </span>
      </div>
      <HeaderRightControls
        elapsed={p.elapsed}
        open={p.open}
        hasActive={p.hasActive}
        onToggleOpen={p.onToggleOpen}
        onStopAll={p.onStopAll}
      />
      <span
        aria-hidden="true"
        style={{ width: `${Math.min(100, pct)}%` }}
        className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-foreground/35 transition-[width] duration-(--ui-duration-normal) dark:bg-white/35"
      />
    </div>
  );
}

const stopAgentById = (items: AiSubagentItem[], id: string) =>
  items.map((a) =>
    a.id === id ? { ...a, status: "stopped" as const, activity: "已手动停止" } : a,
  );

const stopAllActive = (items: AiSubagentItem[]) =>
  items.map((a) =>
    a.status === "running" || a.status === "queued"
      ? { ...a, status: "stopped" as const, activity: "已批量停止" }
      : a,
  );

const summarizeAgents = (list: AiSubagentItem[]) => ({
  running: list.filter((a) => a.status === "running").length,
  done: list.filter((a) => a.status === "completed").length,
  hasActive: list.some((a) => a.status === "running" || a.status === "queued"),
});

function SubagentsList(p: {
  list: AiSubagentItem[];
  cardMode: boolean;
  expanded: Record<string, boolean>;
  onToggleRow: (id: string) => void;
  onStopOne: (id: string) => void;
}) {
  return (
    <div className={cn("flex flex-col gap-0.5", p.cardMode ? "p-2" : "pt-1.5")}>
      {p.list.map((agent) => (
        <SubagentRow
          key={agent.id}
          agent={agent}
          expanded={Boolean(p.expanded[agent.id])}
          onToggle={() => p.onToggleRow(agent.id)}
          onStop={() => p.onStopOne(agent.id)}
        />
      ))}
    </div>
  );
}

export function AiSubagents({
  agents,
  initialAgents = SUBAGENTS_DEFAULT_ITEMS,
  elapsed = "1.4s",
  defaultOpen = true,
  variant = "card",
  onStopAgent,
  onStopAll,
  className,
}: AiSubagentsProps) {
  const [internal, setInternal] = useState<AiSubagentItem[]>(initialAgents);
  const [open, setOpen] = useState(defaultOpen);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const list = agents ?? internal;
  const cardMode = variant === "card";

  const handleStopOne = (id: string) => {
    if (!agents) setInternal((prev) => stopAgentById(prev, id));
    onStopAgent?.(id);
  };
  const handleStopAll = () => {
    if (!agents) setInternal((prev) => stopAllActive(prev));
    onStopAll?.();
  };

  return (
    <div
      data-slot="ai-subagents"
      data-variant={variant}
      className={cn(aiSubagentsContainerVariants({ variant }), className)}
    >
      <SubagentsHeader
        {...summarizeAgents(list)}
        total={list.length}
        elapsed={elapsed}
        open={open}
        cardMode={cardMode}
        onToggleOpen={() => setOpen((v) => !v)}
        onStopAll={handleStopAll}
      />
      {open ? (
        <SubagentsList
          list={list}
          cardMode={cardMode}
          expanded={expanded}
          onToggleRow={(id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))}
          onStopOne={handleStopOne}
        />
      ) : null}
    </div>
  );
}
