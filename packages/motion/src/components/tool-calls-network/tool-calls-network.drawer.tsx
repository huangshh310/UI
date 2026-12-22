import { cn } from "@matt-ui/utils";
import { RotateCcw, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { callDuration, formatJsonPayload } from "./tool-calls-network.helpers.js";
import type { DetailTabKey } from "./tool-calls-network.helpers.js";
import { CallBrandIcon } from "./tool-calls-network.icons.js";
import { DrawerPayloadView } from "./tool-calls-network.payload.js";
import type { NetworkView } from "./tool-calls-network.model.js";
import type { NetworkCall, ToolCallsNetworkLabels } from "./tool-calls-network.types.js";

function DrawerTimingView({
  call,
  duration,
  view,
}: {
  call: NetworkCall;
  duration: number;
  view: NetworkView;
}) {
  const { labels, format } = view;
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border/70 bg-muted/25 p-2.5 tabular-nums">
      <div className="flex justify-between text-muted-foreground">
        <span>{labels.phaseQueued}</span>
        <span className="text-foreground">{format(call.phases?.queued ?? 0)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>{labels.phaseWaiting}</span>
        <span className="text-foreground">{format(call.phases?.waiting ?? 0)}</span>
      </div>
      <div className="flex justify-between border-t border-border/60 pt-1.5 font-medium text-foreground">
        <span>{labels.totalDuration}</span>
        <span>{format(duration)}</span>
      </div>
    </div>
  );
}

function DrawerRetriesView({ call, view }: { call: NetworkCall; view: NetworkView }) {
  if (!call.retries || call.retries.length === 0) {
    return <div className="text-muted-foreground">{view.labels.noRetries}</div>;
  }
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {call.retries.map((retry, index) => (
        <li
          className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/25 px-2.5 py-1.5 tabular-nums"
          key={`${retry.start}-${index}`}
        >
          <span className="min-w-0 truncate text-foreground">
            {view.labels.retryAttempt(index + 1, retry.code, retry.error)}
          </span>
          <span className="shrink-0 text-muted-foreground">{view.format(retry.duration)}</span>
        </li>
      ))}
    </ul>
  );
}

const STATUS_LABEL_KEYS = {
  queued: "statusQueued",
  running: "statusRunning",
  done: "statusDone",
  failed: "statusFailed",
} as const satisfies Record<NetworkCall["status"], keyof ToolCallsNetworkLabels>;

function DrawerStatusActions({
  status,
  labels,
  onClose,
}: {
  status: NetworkCall["status"];
  labels: ToolCallsNetworkLabels;
  onClose: () => void;
}) {
  const label = labels[STATUS_LABEL_KEYS[status]];
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 text-[10px] font-medium",
          status === "failed"
            ? "bg-destructive/12 text-destructive"
            : status === "done"
              ? "bg-success/12 text-success"
              : "bg-muted text-muted-foreground",
        )}
      >
        {label}
      </span>
      <button
        aria-label={labels.closeDetail}
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        onClick={onClose}
        type="button"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}

function DrawerTitleRow({
  call,
  duration,
  view,
  onClose,
}: {
  call: NetworkCall;
  duration: number;
  view: NetworkView;
  onClose: () => void;
}) {
  const { labels } = view;
  return (
    <div className="flex items-start justify-between gap-2 px-3 pt-2.5 pb-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/35">
          <CallBrandIcon call={call} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-foreground">{call.name}</div>
          <div className="text-[11px] tabular-nums text-muted-foreground">
            {[
              call.kind === "llm" ? labels.kindLlm : labels.kindTool,
              call.code,
              view.format(duration),
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
      </div>
      <DrawerStatusActions labels={labels} onClose={onClose} status={call.status} />
    </div>
  );
}

function DrawerTabs({
  call,
  tab,
  labels,
  onTabChange,
}: {
  call: NetworkCall;
  tab: DetailTabKey;
  labels: ToolCallsNetworkLabels;
  onTabChange: (next: DetailTabKey) => void;
}) {
  const tabs: readonly { key: DetailTabKey; label: string }[] = [
    { key: "request", label: labels.tabRequest },
    { key: "response", label: labels.tabResponse },
    { key: "timing", label: labels.tabTiming },
    { key: "retries", label: labels.tabRetries(call.retries?.length ?? 0) },
  ];
  return (
    <div className="px-3 pb-2">
      <div className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-lg bg-muted/55 p-0.5">
        {tabs.map((item) => (
          <button
            aria-pressed={tab === item.key}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
              tab === item.key
                ? "bg-card font-medium text-foreground shadow-[var(--ui-shadow-xs)]"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={item.key}
            onClick={() => onTabChange(item.key)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function RetryCallButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-md bg-card px-2 py-1 text-[11px] font-medium text-foreground ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      onClick={onClick}
      type="button"
    >
      <RotateCcw aria-hidden="true" className="size-3" />
      <span>{label}</span>
    </button>
  );
}

function usePayloadCopy(payloadText: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    if (!payloadText || typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(payloadText).then(() => {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1200);
    });
  };
  return { copied, copy };
}

function payloadFor(call: NetworkCall, tab: DetailTabKey, fallback: string): string {
  if (tab === "request") return formatJsonPayload(call.request, fallback);
  if (tab === "response") return formatJsonPayload(call.error ?? call.response, fallback);
  return "";
}

export function NetworkDetailDrawer({
  call,
  now,
  view,
  onClose,
  onRetryCall,
}: {
  call: NetworkCall;
  now: number;
  view: NetworkView;
  onClose: () => void;
  onRetryCall?: (call: NetworkCall) => void;
}) {
  const reduced = Boolean(useReducedMotion());
  const [tab, setTab] = useState<DetailTabKey>("request");
  const duration = callDuration(call, now);
  const payloadText = payloadFor(call, tab, view.labels.noPayload);
  const { copied, copy } = usePayloadCopy(payloadText);

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      data-slot="tool-calls-network-drawer"
      className="flex min-w-0 flex-col border-t border-border/70 bg-card @min-[40rem]/tcn:border-t-0 @min-[40rem]/tcn:border-l"
      initial={reduced ? false : { opacity: 0, y: 4 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
    >
      <DrawerTitleRow call={call} duration={duration} onClose={onClose} view={view} />
      <DrawerTabs call={call} labels={view.labels} onTabChange={setTab} tab={tab} />
      <div className="px-3 pb-3 text-xs">
        {payloadText ? (
          <DrawerPayloadView
            copied={copied}
            copyLabel={view.labels.copyPayload}
            onCopy={copy}
            text={payloadText}
          />
        ) : null}
        {tab === "timing" ? <DrawerTimingView call={call} duration={duration} view={view} /> : null}
        {tab === "retries" ? <DrawerRetriesView call={call} view={view} /> : null}
        {call.status === "failed" && onRetryCall ? (
          <RetryCallButton label={view.labels.retryCall} onClick={() => onRetryCall(call)} />
        ) : null}
      </div>
    </motion.div>
  );
}
