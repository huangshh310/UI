"use client";

/**
 * AgentThreadScreen 顶部单行紧凑线程栏与离线连接状态条。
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
  return <Wifi className="size-3 shrink-0" aria-hidden="true" />;
};

const ThreadConnectedActions = ({
  connectionStatus,
  labels,
  onSimulateDisconnect,
}: Pick<ThreadConnectionBarProps, "connectionStatus" | "labels" | "onSimulateDisconnect">) => (
  <div className="flex shrink-0 items-center gap-2">
    <output
      aria-live="polite"
      data-slot="agent-thread-connection-bar"
      data-connection-status={connectionStatus}
      className={agentThreadConnectionBarVariants({ connectionStatus })}
    >
      <ThreadConnectionIcon status={connectionStatus} />
      <span>{getThreadConnectionLabel(connectionStatus, labels)}</span>
    </output>
    <button
      type="button"
      data-slot="agent-thread-simulate-disconnect"
      onClick={onSimulateDisconnect}
      className={threadSecondaryButtonClass}
    >
      <Unplug className="size-3" aria-hidden="true" />
      <span>{labels.simulateDisconnectAction}</span>
    </button>
  </div>
);

const ThreadTitleBar = (props: Omit<ThreadConnectionBarProps, "onReconnect">) => (
  <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex min-w-0 items-center gap-2">
      <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-info/12 text-info">
        <Bot className="size-3" aria-hidden="true" />
      </span>
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
        {props.title}
      </h2>
      {props.threadId && (
        <span className="shrink-0 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
          {props.threadId}
        </span>
      )}
      <span className="hidden truncate text-xs text-muted-foreground @[640px]:inline">
        · {props.agentName}
        {props.subtitle ? ` · ${props.subtitle}` : ""}
      </span>
    </div>
    {props.connectionStatus === "connected" && (
      <ThreadConnectedActions
        connectionStatus={props.connectionStatus}
        labels={props.labels}
        onSimulateDisconnect={props.onSimulateDisconnect}
      />
    )}
  </div>
);

const ThreadOfflineNoticeBar = ({
  connectionStatus,
  labels,
  onReconnect,
}: Pick<ThreadConnectionBarProps, "connectionStatus" | "labels" | "onReconnect">) => (
  <output
    aria-live="polite"
    data-slot="agent-thread-connection-bar"
    data-connection-status={connectionStatus}
    className={agentThreadConnectionBarVariants({ connectionStatus })}
  >
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <ThreadConnectionIcon status={connectionStatus} />
      <span className="font-medium">{getThreadConnectionLabel(connectionStatus, labels)}</span>
      <span className="text-foreground/85">· {labels.backgroundRunningNotice}</span>
    </div>
    <button
      type="button"
      data-slot="agent-thread-reconnect"
      onClick={onReconnect}
      className={threadPrimaryButtonClass}
    >
      <RefreshCw className="size-3" aria-hidden="true" />
      <span>{labels.reconnectAction}</span>
    </button>
  </output>
);

export const ThreadHeaderSection = (props: ThreadConnectionBarProps) => (
  <header data-slot="agent-thread-header" className="shrink-0 bg-card">
    <ThreadTitleBar
      threadId={props.threadId}
      title={props.title}
      subtitle={props.subtitle}
      agentName={props.agentName}
      connectionStatus={props.connectionStatus}
      labels={props.labels}
      onSimulateDisconnect={props.onSimulateDisconnect}
    />
    {props.connectionStatus !== "connected" && (
      <ThreadOfflineNoticeBar
        connectionStatus={props.connectionStatus}
        labels={props.labels}
        onReconnect={props.onReconnect}
      />
    )}
  </header>
);
