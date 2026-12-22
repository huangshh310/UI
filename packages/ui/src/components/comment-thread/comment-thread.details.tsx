"use client";

/**
 * CommentThread 的状态行与明细面板：智能体执行结果、可折叠的树状明细，
 * 明细通过 grid 行轨过渡展开，收起时整块 inert。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, CircleX, LoaderCircle } from "lucide-react";
import type {
  CommentThreadDetail,
  CommentThreadLabels,
  CommentThreadMessage,
} from "./comment-thread.types.js";
import { COMMENT_THREAD_FOCUS } from "./comment-thread.variants.js";

const STATUS_META = {
  thinking: { label: "statusThinking", tone: "text-muted-foreground" },
  done: { label: "statusDone", tone: "text-foreground" },
  error: { label: "statusError", tone: "text-destructive" },
} as const;

const StatusIcon = ({ status }: { status: NonNullable<CommentThreadMessage["status"]> }) => {
  if (status === "done") {
    return (
      <span className="grid size-3.5 place-items-center rounded-full bg-success text-success-foreground">
        <Check aria-hidden="true" className="size-2.5" strokeWidth={2.5} />
      </span>
    );
  }
  if (status === "thinking") {
    return (
      <LoaderCircle
        aria-hidden="true"
        className="size-3.5 motion-safe:animate-spin motion-reduce:animate-none"
      />
    );
  }
  return <CircleX aria-hidden="true" className="size-3.5" />;
};

export const CommentThreadStatusRow = ({
  status,
  statusLabel,
  hasDetails,
  open,
  controlsId,
  labels,
  onToggle,
}: {
  status: NonNullable<CommentThreadMessage["status"]>;
  statusLabel?: string;
  labels: CommentThreadLabels;
  hasDetails: boolean;
  open: boolean;
  controlsId: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={hasDetails ? open : undefined}
    aria-controls={hasDetails ? controlsId : undefined}
    disabled={!hasDetails}
    onClick={onToggle}
    className={cn(
      "-ml-1.5 mt-1 flex min-h-7 max-w-full cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-left text-[13px] leading-5 font-medium transition-colors duration-(--ui-duration-fast) disabled:cursor-default pointer-coarse:min-h-11",
      STATUS_META[status].tone,
      hasDetails && "hover:bg-secondary/80",
      COMMENT_THREAD_FOCUS,
    )}
  >
    <span className="grid size-4 shrink-0 place-items-center">
      <StatusIcon status={status} />
    </span>
    <span className="min-w-0 truncate">{statusLabel ?? labels[STATUS_META[status].label]}</span>
    {hasDetails && (
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          open && "rotate-180",
        )}
      />
    )}
  </button>
);

export const CommentThreadDetails = ({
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
    className={cn(
      "grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none",
      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
    )}
  >
    <div className="overflow-hidden" inert={!open}>
      <ul className="m-0 flex list-none flex-col gap-1 pt-0.5 pl-[22px] text-muted-foreground">
        {details.map((detail, index) => (
          <li
            key={typeof detail === "string" ? `${index}-${detail}` : `${index}-${detail.label}`}
            className="relative m-0 leading-5 [overflow-wrap:anywhere]"
          >
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -left-[15px] h-3 w-2.5 rounded-bl-md border-b border-l border-solid border-border/25"
            />
            {typeof detail === "string" ? (
              detail
            ) : (
              <span>
                <span className="text-muted-foreground">{detail.label}：</span>
                <span className="text-foreground/85">{detail.value}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  </div>
);
