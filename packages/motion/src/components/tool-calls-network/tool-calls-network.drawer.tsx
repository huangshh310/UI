import { cn } from "@matt-ui/utils";
import { Check, Copy, X } from "lucide-react";
import { useState } from "react";
import { callDuration, formatDuration, formatJsonPayload } from "./tool-calls-network.helpers.js";
import type { DetailTabKey } from "./tool-calls-network.helpers.js";
import type { NetworkCall } from "./tool-calls-network.types.js";

function DrawerPayloadView({ text }: { text: string }) {
  return (
    <pre
      className="m-0 max-h-44 overflow-auto rounded-md border border-border/80 bg-background p-2.5 font-mono text-[11px] leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动代码容器需要键盘可聚焦
      tabIndex={0}
    >
      {text}
    </pre>
  );
}

function DrawerTimingView({ call, duration }: { call: NetworkCall; duration: number }) {
  return (
    <div className="flex flex-col gap-1.5 tabular-nums">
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
          className="flex items-center justify-between rounded-md border border-border/70 bg-background px-2.5 py-1.5 tabular-nums"
          key={`${retry.start}-${index}`}
        >
          <span className="text-foreground">
            第 {index + 1} 次重试 {retry.code ? `· ${retry.code}` : ""}
            {retry.error ? ` · ${retry.error}` : ""}
          </span>
          <span className="text-muted-foreground">{formatDuration(retry.duration)}</span>
        </li>
      ))}
    </ul>
  );
}

function DrawerActions({
  payloadText,
  copied,
  onCopy,
  onClose,
}: {
  payloadText: string;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {payloadText ? (
        <button
          aria-label="复制载荷"
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onClick={onCopy}
          type="button"
        >
          {copied ? (
            <Check aria-hidden="true" className="size-3 text-success" />
          ) : (
            <Copy aria-hidden="true" className="size-3" />
          )}
          <span>{copied ? "已复制" : "复制"}</span>
        </button>
      ) : null}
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

function DrawerHeader(props: {
  call: NetworkCall;
  tab: DetailTabKey;
  onTabChange: (next: DetailTabKey) => void;
  payloadText: string;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}) {
  const tabs: readonly { key: DetailTabKey; label: string }[] = [
    { key: "request", label: "请求" },
    { key: "response", label: "响应" },
    { key: "timing", label: "耗时" },
    { key: "retries", label: `重试 (${props.call.retries?.length ?? 0})` },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 px-3 py-2">
      <div className="flex items-center gap-1">
        {tabs.map((item) => (
          <button
            aria-pressed={props.tab === item.key}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              props.tab === item.key
                ? "bg-background font-medium text-foreground shadow-[var(--ui-shadow-xs)]"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={item.key}
            onClick={() => props.onTabChange(item.key)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
      <DrawerActions
        copied={props.copied}
        onClose={props.onClose}
        onCopy={props.onCopy}
        payloadText={props.payloadText}
      />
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
    <div className="flex flex-col border-t border-border bg-muted/20">
      <DrawerHeader
        call={call}
        copied={copied}
        onClose={onClose}
        onCopy={handleCopy}
        onTabChange={setTab}
        payloadText={payloadText}
        tab={tab}
      />
      <div className="p-3 text-xs">
        {payloadText ? <DrawerPayloadView text={payloadText} /> : null}
        {tab === "timing" ? <DrawerTimingView call={call} duration={duration} /> : null}
        {tab === "retries" ? <DrawerRetriesView call={call} /> : null}
      </div>
    </div>
  );
}
