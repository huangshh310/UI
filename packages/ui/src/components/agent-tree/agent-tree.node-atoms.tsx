"use client";

/**
 * AgentTree 节点卡的标题区：像素星号头像、状态徽章、可选择的名称行与描述。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, LoaderCircle, X } from "lucide-react";
import type { AgentTreeLabels, AgentTreeNode } from "./agent-tree.types.js";
import { statusLabel } from "./agent-tree.utils.js";
import { AGENT_TREE_FOCUS_RING, AGENT_TREE_STATUS_STYLE } from "./agent-tree.variants.js";

/** 像素风格的四芒星：用阶梯方块拼出的迷你 sparkle，用作代理头像的默认装饰。 */
export const TreePixelSparkle = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="currentColor"
    className={cn("shrink-0", className)}
  >
    <path d="M7 0h2v3h3v2h2v2h-2v2h3v2h-2v2h-2v3H7v-3H5v-2H3v-2H0V7h2V5h2V3h3V0z" />
  </svg>
);

const StatusChip = ({
  status,
  labels,
}: {
  status: AgentTreeNode["status"];
  labels: AgentTreeLabels;
}) => {
  const style = AGENT_TREE_STATUS_STYLE[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
        style.chip,
      )}
    >
      {status === "running" ? (
        <LoaderCircle
          aria-hidden="true"
          className="size-3 motion-safe:animate-spin motion-reduce:hidden"
          style={{ animationDuration: "2.4s" }}
        />
      ) : status === "done" ? (
        <Check aria-hidden="true" className="size-3" strokeWidth={3} />
      ) : status === "failed" ? (
        <X aria-hidden="true" className="size-3" strokeWidth={3} />
      ) : (
        <span aria-hidden="true" className={cn("size-1.5 rounded-full", style.dot)} />
      )}
      {statusLabel(status, labels)}
    </span>
  );
};

/** 头像缺省为珊瑚色像素星号，放在浅底圆角块里 */
export const NodeAvatar = ({ node }: { node: AgentTreeNode }) => (
  <span
    aria-hidden="true"
    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-solid border-border/70 bg-secondary/70 dark:border-white/10"
  >
    {node.avatar ?? <TreePixelSparkle className="text-orange-500" />}
  </span>
);

const NodeName = ({
  node,
  onSelect,
}: {
  node: AgentTreeNode;
  onSelect?: (id: string, node: AgentTreeNode) => void;
}) =>
  onSelect ? (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onSelect(node.id, node);
      }}
      className={cn(
        "min-w-0 cursor-pointer truncate border-0 bg-transparent p-0 text-left text-[13px] font-semibold text-foreground hover:underline",
        AGENT_TREE_FOCUS_RING,
      )}
    >
      {node.name}
    </button>
  ) : (
    <span className="min-w-0 truncate text-[13px] font-semibold text-foreground">{node.name}</span>
  );

const LogToggleButton = ({
  ariaLabel,
  id,
  open,
  onToggle,
}: {
  ariaLabel: string;
  id: string;
  open: boolean;
  onToggle: (id: string) => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    aria-label={ariaLabel}
    onClick={() => onToggle(id)}
    className={cn(
      "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      AGENT_TREE_FOCUS_RING,
    )}
  >
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3.5 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
        open && "rotate-180",
      )}
    />
  </button>
);

export const NodeTitleRow = ({
  node,
  logOpen,
  labels,
  onSelect,
  onToggleLog,
}: {
  node: AgentTreeNode;
  logOpen: boolean;
  labels: AgentTreeLabels;
  onSelect?: (id: string, node: AgentTreeNode) => void;
  onToggleLog: (id: string) => void;
}) => (
  <>
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <NodeName node={node} onSelect={onSelect} />
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <StatusChip status={node.status} labels={labels} />
        {node.log && (
          <LogToggleButton
            ariaLabel={labels.recentLog(node.name)}
            open={logOpen}
            onToggle={onToggleLog}
            id={node.id}
          />
        )}
      </div>
    </div>
    {node.model && <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">{node.model}</p>}
    <p className="m-0 mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {node.task}
    </p>
    {node.error && (
      <p className="m-0 mt-1 text-[11px] leading-relaxed text-red-700 dark:text-red-300">
        {node.error}
      </p>
    )}
  </>
);
