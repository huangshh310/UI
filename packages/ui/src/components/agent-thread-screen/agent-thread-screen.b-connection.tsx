"use client";

/**
 * AgentThreadScreen 顶部线程标题栏与连接状态条（支持断线重连态与后台持续运行提示）。
 */
import { Bot, Loader2, RefreshCw, Unplug, Wifi, WifiOff } from "lucide-react";
import { getThreadConnectionLabel } from "./agent-thread-screen.a-model.js";
import type {
  AgentThreadConnectionStatus,
  AgentThreadLabels,
} from "./agent-thread-screen.types.js";
import {
  agentThreadConnectionBarVariants,
  threadPrimaryButtonClass,
  threadSecondaryButtonClass,
} from "./agent-thread-screen.variants.js";

export interface ThreadConnectionBarProps {
  threadId?: string;
  title: string;
  subtitle?: string;
  agentName: string;
  connectionStatus: AgentThreadConnectionStatus;
  labels: AgentThreadLabels;
  onReconnect: () => void;
  onSimulateDisconnect: () => void;
}

const ThreadConnectionIcon = ({ status }: { status: AgentThreadConnectionStatus }) => {
  if (status === "disconnected")
    return <WifiOff className="size-3.5 shrink-0" aria-hidden="true" />;
  if (status === "reconnecting") {
    return (
      <Loader2
        className="size-3.5 shrink-0 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  return <Wifi className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
};

const ThreadTitleBar = (
  props: Pick<
    ThreadConnectionBarProps,
    "threadId" | "title" | "subtitle" | "agentName" | "labels" | "onSimulateDisconnect"
  > & { isOffline: boolean },
) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Bot className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.title}</h2>
          {props.threadId && (
            <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {props.threadId}
            </span>
          )}
        </div>
        <p className="m-0 truncate text-xs text-muted-foreground">
          {props.agentName}
          {props.subtitle ? ` · ${props.subtitle}` : ""}
        </p>
      </div>
    </div>
    {!props.isOffline && (
      <button
        type="button"
        data-slot="agent-thread-simulate-disconnect"
        onClick={props.onSimulateDisconnect}
        className={threadSecondaryButtonClass}
      >
        <Unplug className="size-3" aria-hidden="true" />
        {props.labels.simulateDisconnectAction}
      </button>
    )}
  </div>
);

const ThreadConnectionNoticeBar = ({
  connectionStatus,
  labels,
  onReconnect,
}: Pick<ThreadConnectionBarProps, "connectionStatus" | "labels" | "onReconnect">) => {
  const isOffline = connectionStatus !== "connected";
  return (
    <output
      aria-live="polite"
      data-slot="agent-thread-connection-bar"
      data-connection-status={connectionStatus}
      className={agentThreadConnectionBarVariants({ connectionStatus })}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <ThreadConnectionIcon status={connectionStatus} />
        <span className="font-semibold">{getThreadConnectionLabel(connectionStatus, labels)}</span>
        {isOffline && <span className="text-foreground">· {labels.backgroundRunningNotice}</span>}
      </div>
      {isOffline && (
        <button
          type="button"
          data-slot="agent-thread-reconnect"
          onClick={onReconnect}
          className={threadPrimaryButtonClass}
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {labels.reconnectAction}
        </button>
      )}
    </output>
  );
};

export const ThreadHeaderSection = (props: ThreadConnectionBarProps) => (
  <header data-slot="agent-thread-header" className="shrink-0 bg-card">
    <ThreadTitleBar
      threadId={props.threadId}
      title={props.title}
      subtitle={props.subtitle}
      agentName={props.agentName}
      labels={props.labels}
      isOffline={props.connectionStatus !== "connected"}
      onSimulateDisconnect={props.onSimulateDisconnect}
    />
    <ThreadConnectionNoticeBar
      connectionStatus={props.connectionStatus}
      labels={props.labels}
      onReconnect={props.onReconnect}
    />
  </header>
);
