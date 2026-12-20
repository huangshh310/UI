import { cn } from "@matt-ui/utils";
import { Check, Copy, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { callDuration, formatDuration, formatJsonPayload } from "./tool-calls-network.helpers.js";
import type { DetailTabKey } from "./tool-calls-network.helpers.js";
import { CallBrandIcon } from "./tool-calls-network.icons.js";
import type { NetworkCall } from "./tool-calls-network.types.js";

function renderHighlightedLine(line: string, index: number) {
  const match = /^(\s*)("[^"]+")(:\s*)(.*)$/.exec(line);
  if (!match) {
    return (
      <span className="block text-muted-foreground" key={index}>
        {line}
      </span>
    );
  }
  const [, indent, key, colon, rawVal] = match;
  const val = rawVal ?? "";
  const valCls = val.startsWith('"')
    ? "text-trail-strong"
    : /^(?:-?\d|true|false|null)/.test(val)
      ? "text-warning"
      : "text-muted-foreground";
  return (
    <span className="block" key={index}>
      <span>{indent}</span>
      <span className="text-foreground">{key}</span>
      <span className="text-muted-foreground">{colon}</span>
      <span className={valCls}>{val}</span>
    </span>
  );
}

function DrawerPayloadView({
  text,
  copied,
  onCopy,
}: {
  text: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="relative">
      <button
        aria-label="复制载荷"
        className="absolute top-2 right-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border/80 bg-card text-muted-foreground shadow-[var(--ui-shadow-xs)] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        onClick={onCopy}
        type="button"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-3 text-success" />
        ) : (
          <Copy aria-hidden="true" className="size-3" />
        )}
      </button>
      <pre
        className="m-0 max-h-52 overflow-auto rounded-lg border border-border/70 bg-muted/35 p-2.5 pr-9 font-mono text-[11px] leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动代码容器需要键盘可聚焦
        tabIndex={0}
      >
        <span className="sr-only select-none">{text}</span>
        <code aria-hidden="true" className="block">
          {text.split("\n").map(renderHighlightedLine)}
        </code>
      </pre>
    </div>
  );
}

function DrawerTimingView({ call, duration }: { call: NetworkCall; duration: number }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border/70 bg-muted/25 p-2.5 tabular-nums">
      <div className="flex justify-between text-muted-foreground">
        <span>排队等待</span>
        <span className="text-foreground">{formatDuration(call.phases?.queued ?? 0)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>首字节等待</span>
        <span className="text-foreground">{formatDuration(call.phases?.waiting ?? 0)}</span>
      </div>
      <div className="flex justify-between border-t border-border/60 pt-1.5 font-medium text-foreground">
        <span>总耗时</span>
        <span>{formatDuration(duration)}</span>
      </div>
    </div>
  );
}

function DrawerRetriesView({ call }: { call: NetworkCall }) {
  if (!call.retries || call.retries.length === 0) {
    return <div className="text-muted-foreground">该调用未发生重试。</div>;
  }
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {call.retries.map((retry, index) => (
        <li
          className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/25 px-2.5 py-1.5 tabular-nums"
          key={`${retry.start}-${index}`}
        >
          <span className="min-w-0 truncate text-foreground">
            第 {index + 1} 次重试 {retry.code ? `· ${retry.code}` : ""}
            {retry.error ? ` · ${retry.error}` : ""}
          </span>
          <span className="shrink-0 text-muted-foreground">{formatDuration(retry.duration)}</span>
        </li>
      ))}
    </ul>
  );
}

function DrawerStatusActions({
  status,
  onClose,
}: {
  status: NetworkCall["status"];
  onClose: () => void;
}) {
  const label = status === "failed" ? "失败" : status === "running" ? "运行中" : "完成";
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 text-[10px] font-medium",
          status === "failed" ? "bg-destructive/12 text-destructive" : "bg-success/12 text-success",
        )}
      >
        {label}
      </span>
      <button
        aria-label="关闭详情"
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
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
  onClose,
}: {
  call: NetworkCall;
  duration: number;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-2 px-3 pt-2.5 pb-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/35">
          <CallBrandIcon call={call} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-foreground">{call.name}</div>
          <div className="text-[11px] tabular-nums text-muted-foreground">
            {call.kind === "llm" ? "模型调用" : "工具调用"} · {call.code ?? "200"} ·{" "}
            {formatDuration(duration)}
          </div>
        </div>
      </div>
      <DrawerStatusActions onClose={onClose} status={call.status} />
    </div>
  );
}

function DrawerTabs({
  call,
  tab,
  onTabChange,
}: {
  call: NetworkCall;
  tab: DetailTabKey;
  onTabChange: (next: DetailTabKey) => void;
}) {
  const tabs: readonly { key: DetailTabKey; label: string }[] = [
    { key: "request", label: "请求" },
    { key: "response", label: "响应" },
    { key: "timing", label: "耗时" },
    { key: "retries", label: `重试 (${call.retries?.length ?? 0})` },
  ];
  return (
    <div className="px-3 pb-2">
      <div className="inline-flex items-center gap-0.5 rounded-lg bg-muted/55 p-0.5">
        {tabs.map((item) => (
          <button
            aria-pressed={tab === item.key}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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

export function NetworkDetailDrawer({
  call,
  now,
  onClose,
}: {
  call: NetworkCall;
  now: number;
  onClose: () => void;
}) {
  const reduced = Boolean(useReducedMotion());
  const [tab, setTab] = useState<DetailTabKey>("request");
  const [copied, setCopied] = useState(false);
  const duration = callDuration(call, now);
  const payloadText =
    tab === "request"
      ? formatJsonPayload(call.request)
      : tab === "response"
        ? formatJsonPayload(call.error ?? call.response)
        : "";

  const handleCopy = () => {
    if (!payloadText || typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(payloadText).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    });
  };

  return (
    <motion.div
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-col border-t border-border/70 bg-card @min-[40rem]/tcn:border-t-0 @min-[40rem]/tcn:border-l"
      initial={reduced ? false : { opacity: 0, x: 8 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
    >
      <DrawerTitleRow call={call} duration={duration} onClose={onClose} />
      <DrawerTabs call={call} onTabChange={setTab} tab={tab} />
      <div className="px-3 pb-3 text-xs">
        {payloadText ? (
          <DrawerPayloadView copied={copied} onCopy={handleCopy} text={payloadText} />
        ) : null}
        {tab === "timing" ? <DrawerTimingView call={call} duration={duration} /> : null}
        {tab === "retries" ? <DrawerRetriesView call={call} /> : null}
      </div>
    </motion.div>
  );
}
