"use client";

/**
 * AiWorkspaceBlock 内部会话区部件：会话头、消息流与底部输入面板。
 */
import { ScrollArea } from "@base-ui/react/scroll-area";
import { PromptInput } from "../prompt-input/index.js";
import type {
  AiMessage,
  AiThread,
  AiWorkspaceBlockLabels,
  AiWorkspaceModel,
} from "./ai-workspace-block.types.js";

const MessageRow = ({
  msg,
  showTimestamps,
  labels,
}: {
  msg: AiMessage;
  showTimestamps: boolean;
  labels: AiWorkspaceBlockLabels;
}) => {
  if (msg.role === "user") {
    return (
      <div
        data-slot="ai-workspace-message"
        data-role="user"
        className="flex flex-col items-end gap-1"
      >
        <div className="max-w-[82%] rounded-xl bg-secondary/80 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-foreground">
          <p className="m-0">{msg.content}</p>
        </div>
        {showTimestamps && (
          <span className="pr-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            {labels.user} · {msg.timestamp}
          </span>
        )}
      </div>
    );
  }
  return (
    <div
      data-slot="ai-workspace-message"
      data-role="assistant"
      className="flex flex-col items-start gap-1"
    >
      <p className="m-0 text-[13.5px] leading-[1.7] text-foreground/92">{msg.content}</p>
      {showTimestamps && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.assistant} · {msg.timestamp}
        </span>
      )}
    </div>
  );
};

const ChatHeader = ({
  thread,
  modelLabel,
  labels,
}: {
  thread: AiThread;
  modelLabel?: string;
  labels: AiWorkspaceBlockLabels;
}) => (
  <div
    data-slot="ai-workspace-chat-header"
    className="flex flex-wrap items-center justify-between gap-2 border-b border-solid border-border/75 px-4 py-2.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <p className="m-0 truncate text-xs font-semibold tracking-tight text-foreground">
        {thread.title}
      </p>
      <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums sm:inline">
        {labels.messageCount(thread.messages.length)}
      </span>
    </div>
    {modelLabel && (
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
        {modelLabel}
      </span>
    )}
  </div>
);

export interface ChatPaneProps {
  thread: AiThread;
  models?: AiWorkspaceModel[];
  model: string;
  suggestions?: string[];
  draft: string;
  sending: boolean;
  showTimestamps: boolean;
  labels: AiWorkspaceBlockLabels;
  onModelChange: (id: string) => void;
  onDraftChange: (text: string) => void;
  /** 未提供时不渲染输入框 */
  onSubmit?: (text: string) => void;
}

const MessageList = ({ thread, showTimestamps, labels }: ChatPaneProps) => (
  <ScrollArea.Root className="flex min-h-0 flex-1 flex-col">
    <ScrollArea.Viewport
      data-slot="ai-workspace-messages"
      tabIndex={0}
      role="log"
      aria-label={thread.title}
      className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {thread.messages.length === 0 ? (
        <p className="m-0 text-[13px] text-muted-foreground">{labels.emptyThread}</p>
      ) : (
        thread.messages.map((msg) => (
          <MessageRow key={msg.id} msg={msg} showTimestamps={showTimestamps} labels={labels} />
        ))
      )}
    </ScrollArea.Viewport>
  </ScrollArea.Root>
);

export const ChatPane = (props: ChatPaneProps) => {
  const { models, model, labels, onSubmit } = props;
  const modelLabel = models?.find((m) => m.id === model)?.label ?? (model || undefined);
  return (
    <div data-slot="ai-workspace-chat" className="flex min-w-0 flex-1 flex-col">
      <ChatHeader thread={props.thread} modelLabel={modelLabel} labels={labels} />
      <MessageList {...props} />
      {onSubmit && (
        <div className="border-t border-solid border-border/75 px-4 py-3">
          <PromptInput
            className="max-w-none"
            size="sm"
            radius="lg"
            status={props.sending ? "submitting" : "idle"}
            value={props.draft}
            onValueChange={props.onDraftChange}
            onSubmit={onSubmit}
            models={models}
            selectedModel={model}
            onModelChange={props.onModelChange}
            suggestions={props.suggestions}
            onSelectSuggestion={props.onDraftChange}
            placeholder={labels.placeholder}
            aria-label={labels.composer}
          />
        </div>
      )}
    </div>
  );
};
