import { cn } from "@matt-ui/utils";
import { AlertTriangle, Circle, FileText, Loader2, Terminal, X } from "lucide-react";
import type { KeyboardEvent } from "react";
import { basenameFile, type ResolvedCause } from "./root-cause-tree.model.js";
import type { FailureRoot } from "./root-cause-tree.types.js";
import {
  rctCardBase,
  rctCardRuledOut,
  rctCardSelected,
  rctFileChip,
  rctGateBase,
  rctGateIdle,
  rctGateLit,
} from "./root-cause-tree.variants.js";

function ConfirmedStatus({ isLeaf, timeText }: { isLeaf: boolean; timeText: string }) {
  if (isLeaf) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-destructive">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-destructive" />
        <span className="rounded-[5px] bg-destructive/10 px-1.5 py-0.5 text-[10.5px] leading-none group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:p-0">
          根因
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-destructive" />
      已确认{timeText}
    </span>
  );
}

function StatusLabel({
  item,
  formatTime,
}: {
  item: ResolvedCause;
  formatTime: (ms: number) => string;
}) {
  const timeText = item.node.at !== undefined ? ` · ${formatTime(item.node.at)}` : "";
  if (item.status === "checking") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-trail-strong">
        <Loader2
          size={11}
          aria-hidden="true"
          className="shrink-0 animate-spin motion-reduce:animate-none"
        />
        排查中
      </span>
    );
  }
  if (item.status === "ruled-out") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
        <X size={11} aria-hidden="true" className="shrink-0" />
        已排除{timeText}
      </span>
    );
  }
  if (item.status === "confirmed")
    return <ConfirmedStatus isLeaf={item.isLeaf} timeText={timeText} />;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
      <Circle size={10} aria-hidden="true" className="shrink-0" />
      待排查
    </span>
  );
}

function RootFooter({
  failure,
  resolved,
  investigating,
}: {
  failure: FailureRoot;
  resolved: boolean;
  investigating: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-destructive/10 px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-destructive group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:px-0">
          <AlertTriangle size={10} aria-hidden="true" className="shrink-0" />
          失败
        </span>
        {failure.detail && <span className="truncate text-muted-foreground">{failure.detail}</span>}
      </div>
      {resolved ? (
        <span className="shrink-0 rounded-[5px] bg-trail/12 px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-trail-strong group-data-[surface=classic]/rct:bg-transparent group-data-[surface=classic]/rct:px-0">
          已定位根因
        </span>
      ) : (
        <span className="shrink-0 text-muted-foreground">
          {investigating ? "排查中" : "待定位"}
        </span>
      )}
    </div>
  );
}

function FileBadge({ files }: { files?: readonly string[] }) {
  if (!files?.length) return null;
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <span className={rctFileChip}>
        <FileText size={10} aria-hidden="true" className="shrink-0" />
        <span className="truncate">{basenameFile(files[0]!)}</span>
      </span>
      {files.length > 1 && (
        <span className="shrink-0 text-[11px] text-muted-foreground">+{files.length - 1}</span>
      )}
    </div>
  );
}

function CardTitleRow({
  item,
  narrow,
  isRuledOut,
  checking,
}: {
  item: ResolvedCause;
  narrow: boolean;
  isRuledOut: boolean;
  checking: boolean;
}) {
  return (
    <div className="flex w-full items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] text-muted-foreground",
          isRuledOut && "opacity-60 grayscale",
        )}
      >
        {item.node.icon ?? <Terminal size={13} />}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-[0.8125rem] leading-4 font-semibold",
          isRuledOut ? "text-muted-foreground" : "text-card-foreground",
          checking && "animate-pulse motion-reduce:animate-none",
        )}
      >
        {item.node.title}
      </span>
      {narrow && item.children.length > 0 && (
        <span
          className={cn(
            rctGateBase,
            "h-4 px-1.5 text-[9.5px]",
            item.lit ? rctGateLit : rctGateIdle,
          )}
        >
          {item.gate}
        </span>
      )}
    </div>
  );
}

function gateSrText(item: ResolvedCause) {
  if (item.children.length === 0) return "";
  return `，${item.gate === "and" ? "需同时满足" : "满足任意一项"}下方 ${item.children.length} 项`;
}

export interface CauseCardProps {
  item: ResolvedCause;
  failure: FailureRoot;
  narrow: boolean;
  selected: boolean;
  dimmed: boolean;
  resolved: boolean;
  investigating: boolean;
  tabIndex: number;
  formatTime: (ms: number) => string;
  onSelect: (id: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>, id: string) => void;
}

function CardBody(props: CauseCardProps) {
  const { item, narrow } = props;
  if (narrow && !item.isRoot) {
    return (
      <div className="flex w-full items-center justify-between gap-2">
        <FileBadge files={item.node.files} />
        <StatusLabel item={item} formatTime={props.formatTime} />
      </div>
    );
  }
  return (
    <>
      <FileBadge files={item.node.files} />
      {item.isRoot ? (
        <RootFooter
          failure={props.failure}
          resolved={props.resolved}
          investigating={props.investigating}
        />
      ) : (
        <StatusLabel item={item} formatTime={props.formatTime} />
      )}
    </>
  );
}

export function CauseCard(props: CauseCardProps) {
  const { item, narrow } = props;
  const isRuledOut = !item.isRoot && item.status === "ruled-out";
  const checking = !item.isRoot && item.status === "checking";
  const heightCls = !narrow ? "h-[86px]" : item.isRoot ? "h-[84px]" : "h-[64px] py-2";
  const gateHint = gateSrText(item);
  return (
    <button
      type="button"
      role="treeitem"
      data-cause-id={item.id}
      aria-selected={props.selected}
      tabIndex={props.tabIndex}
      onClick={() => props.onSelect(item.id)}
      onKeyDown={(e) => props.onKeyDown(e, item.id)}
      className={cn(
        rctCardBase,
        heightCls,
        isRuledOut && rctCardRuledOut,
        props.selected && rctCardSelected,
        props.dimmed && "opacity-55",
      )}
    >
      <CardTitleRow item={item} narrow={narrow} isRuledOut={isRuledOut} checking={checking} />
      <CardBody {...props} />
      {gateHint && <span className="sr-only">{gateHint}</span>}
    </button>
  );
}
