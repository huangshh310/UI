"use client";

import {
  ChevronRight,
  Database,
  FileCode2,
  FileSpreadsheet,
  FileText,
  MessageSquare,
  Pin,
  Presentation,
} from "lucide-react";
import { formatOverviewNumber } from "./assistant-overview-screen.a-model.js";
import type {
  AssistantOverviewChatItem,
  AssistantOverviewFileItem,
  AssistantOverviewFileKind,
  AssistantOverviewScreenLabels,
} from "./assistant-overview-screen.types.js";
import {
  assistantOverviewCardClass,
  assistantOverviewRowButtonClass,
} from "./assistant-overview-screen.variants.js";

const OverviewFileKindIcon = ({ kind }: { kind: AssistantOverviewFileKind }) => {
  if (kind === "code") return <FileCode2 className="size-4 text-info" aria-hidden="true" />;
  if (kind === "sheet")
    return <FileSpreadsheet className="size-4 text-success" aria-hidden="true" />;
  if (kind === "slide") return <Presentation className="size-4 text-warning" aria-hidden="true" />;
  if (kind === "data") return <Database className="size-4 text-info" aria-hidden="true" />;
  return <FileText className="size-4 text-muted-foreground" aria-hidden="true" />;
};

const OverviewChatRow = ({
  chat,
  labels,
  formatValue,
  onOpen,
}: {
  chat: AssistantOverviewChatItem;
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onOpen?: () => void;
}) => (
  <button
    type="button"
    data-slot="assistant-overview-chat-item"
    onClick={onOpen}
    className={assistantOverviewRowButtonClass}
  >
    <div className="min-w-0 flex-1">
      <div className="flex items-center gap-1.5">
        {chat.pinned && <Pin className="size-3 shrink-0 text-info" aria-hidden="true" />}
        <span className="truncate text-[13px] font-medium text-foreground">{chat.title}</span>
      </div>
      {chat.summary && (
        <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{chat.summary}</p>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
        {chat.project && (
          <span className="rounded bg-secondary px-1.5 py-0.5 font-medium text-foreground">
            {chat.project}
          </span>
        )}
        {chat.messageCount !== undefined && (
          <span>
            {labels.chatMessagesCount(formatOverviewNumber(chat.messageCount, formatValue))}
          </span>
        )}
        <span>{chat.updatedAt}</span>
      </div>
    </div>
    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  </button>
);

export interface OverviewRecentChatsCardProps {
  chats: readonly AssistantOverviewChatItem[];
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onOpenChat?: (chat: AssistantOverviewChatItem) => void;
}

export const OverviewRecentChatsCard = ({
  chats,
  labels,
  formatValue,
  onOpenChat,
}: OverviewRecentChatsCardProps) => (
  <section data-slot="assistant-overview-chats" className={assistantOverviewCardClass}>
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <MessageSquare className="size-4 text-info" aria-hidden="true" />
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.recentChatsTitle}</h2>
      </div>
      <span className="font-mono text-xs text-muted-foreground">
        {formatOverviewNumber(chats.length, formatValue)}
      </span>
    </div>
    {chats.length === 0 ? (
      <p className="m-0 py-6 text-center text-xs text-muted-foreground">
        {labels.recentChatsEmpty}
      </p>
    ) : (
      <div className="flex flex-col gap-1">
        {chats.map((chat) => (
          <OverviewChatRow
            key={chat.id}
            chat={chat}
            labels={labels}
            formatValue={formatValue}
            onOpen={() => onOpenChat?.(chat)}
          />
        ))}
      </div>
    )}
  </section>
);

const OverviewFileRow = ({
  file,
  kindLabel,
  onOpen,
}: {
  file: AssistantOverviewFileItem;
  kindLabel: string;
  onOpen?: () => void;
}) => (
  <button
    type="button"
    data-slot="assistant-overview-file-item"
    onClick={onOpen}
    className={assistantOverviewRowButtonClass}
  >
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary">
        <OverviewFileKindIcon kind={file.kind} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-medium text-foreground">{file.name}</span>
          <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
            {kindLabel}
          </span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          {file.sourceChat && <span className="truncate">{file.sourceChat}</span>}
          {file.size && <span className="font-mono">{file.size}</span>}
          <span>{file.createdAt}</span>
        </div>
      </div>
    </div>
    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  </button>
);

export interface OverviewGeneratedFilesCardProps {
  files: readonly AssistantOverviewFileItem[];
  labels: AssistantOverviewScreenLabels;
  formatValue?: (value: number) => string;
  onOpenFile?: (file: AssistantOverviewFileItem) => void;
}

export const OverviewGeneratedFilesCard = ({
  files,
  labels,
  formatValue,
  onOpenFile,
}: OverviewGeneratedFilesCardProps) => (
  <section data-slot="assistant-overview-files" className={assistantOverviewCardClass}>
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <FileText className="size-4 text-info" aria-hidden="true" />
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.generatedFilesTitle}</h2>
      </div>
      <span className="font-mono text-xs text-muted-foreground">
        {formatOverviewNumber(files.length, formatValue)}
      </span>
    </div>
    {files.length === 0 ? (
      <p className="m-0 py-6 text-center text-xs text-muted-foreground">
        {labels.generatedFilesEmpty}
      </p>
    ) : (
      <div className="flex flex-col gap-1">
        {files.map((file) => (
          <OverviewFileRow
            key={file.id}
            file={file}
            kindLabel={labels.fileKindLabels[file.kind]}
            onOpen={() => onOpenFile?.(file)}
          />
        ))}
      </div>
    )}
  </section>
);
