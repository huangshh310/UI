"use client";

/**
 * CommentThread 的状态行与 Details 明细面板：智能体执行状态、可折叠 grid-rows 动画明细。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, ChevronDown, CircleX, Loader2 } from "lucide-react";
import type { CommentThreadDetail, CommentThreadItem } from "./comment-thread.types.js";
import { COMMENT_THREAD_FOCUS_RING } from "./comment-thread.variants.js";

const STATUS_META = {
  thinking: { icon: Loader2, label: "正在整理回复…", className: "text-muted-foreground" },
  done: {
    icon: CheckCircle2,
    label: "已完成",
    className: "text-emerald-700 dark:text-emerald-300",
  },
  error: { icon: CircleX, label: "处理失败", className: "text-rose-700 dark:text-rose-300" },
} as const;

/** 折叠状态箭头：无明细时整体不渲染 */
const DetailsChevron = ({ open, visible }: { open: boolean; visible: boolean }) => {
  if (!visible) return null;
  return (
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3 transition-transform duration-200 motion-reduce:transition-none",
        open && "rotate-180",
      )}
    />
  );
};

export const StatusRow = ({
  status,
  statusLabel,
  hasDetails,
  open,
  controlsId,
  onToggle,
}: {
  status: NonNullable<CommentThreadItem["status"]>;
  statusLabel?: string;
  hasDetails: boolean;
  open: boolean;
  controlsId: string;
  onToggle: () => void;
}) => {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <button
      type="button"
      aria-expanded={hasDetails ? open : undefined}
      aria-controls={hasDetails ? controlsId : undefined}
      disabled={!hasDetails}
      onClick={onToggle}
      className={cn(
        "mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-0 py-0 text-[11px] font-medium transition-colors disabled:cursor-default",
        meta.className,
        hasDetails && "hover:text-foreground",
        COMMENT_THREAD_FOCUS_RING,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          "size-3.5",
          status === "thinking" && "animate-spin motion-reduce:animate-none",
        )}
      />
      <span>{statusLabel ?? meta.label}</span>
      <DetailsChevron open={open} visible={hasDetails} />
    </button>
  );
};

export const DetailsPanel = ({
  details,
  open,
  id,
}: {
  details: (CommentThreadDetail | string)[];
  open: boolean;
  id: string;
}) => (
  <div
    id={id}
    aria-hidden={!open}
    className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" inert={!open}>
      <div className="mt-2 rounded-xl border border-solid border-border/60 bg-secondary/35 px-3 py-2.5 font-mono text-[11px] leading-relaxed dark:border-white/8 dark:bg-white/[0.025]">
        {details.every((detail) => typeof detail === "string") ? (
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {(details as string[]).map((line) => (
              <li key={line} className="m-0 truncate p-0 text-foreground/85">
                {line}
              </li>
            ))}
          </ul>
        ) : (
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
            {(details as CommentThreadDetail[]).map((detail, index) => (
              <div
                key={typeof detail === "string" ? detail : `${detail.label}-${index}`}
                className="contents"
              >
                <dt className="m-0 text-[10px] font-medium text-muted-foreground">
                  {typeof detail === "string" ? "·" : detail.label}
                </dt>
                <dd className="m-0 min-w-0 truncate text-[11px] text-foreground">
                  {typeof detail === "string" ? detail : detail.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  </div>
);
