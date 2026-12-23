"use client";

import {
  Clock,
  Database,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Files,
  MessageSquare,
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
  if (kind === "code")
    return <FileCode2 className="size-3.5 text-palette-blue" aria-hidden="true" />;
  if (kind === "sheet")
    return <FileSpreadsheet className="size-3.5 text-palette-green" aria-hidden="true" />;
  if (kind === "slide")
    return <Presentation className="size-3.5 text-palette-orange" aria-hidden="true" />;
  if (kind === "data")
    return <Database className="size-3.5 text-palette-purple" aria-hidden="true" />;
  return <FileText className="size-3.5 text-palette-blue" aria-hidden="true" />;
};

const OverviewChatRow = ({
  chat,
  showDivider,
  onOpen,
}: {
  chat: AssistantOverviewChatItem;
  showDivider: boolean;
  onOpen?: () => void;
}) => (
  <div className={showDivider ? "border-t border-border/50" : undefined}>
    <button
      type="button"
      data-slot="assistant-overview-chat-item"
      onClick={onOpen}
      className={assistantOverviewRowButtonClass}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <MessageSquare className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="truncate text-xs font-medium text-foreground">{chat.title}</span>
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
        {chat.updatedAt}
      </span>
    </button>
  </div>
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
}: OverviewRecentChatsCardProps) => {
  const visible = chats.slice(0, 3);
  const extraCount = Math.max(0, chats.length - visible.length);
  return (
    <section data-slot="assistant-overview-chats" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-medium text-foreground">{labels.recentChatsTitle}</h2>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {extraCount > 0
            ? `另有 ${formatOverviewNumber(extraCount, formatValue)} 条`
            : formatOverviewNumber(chats.length, formatValue)}
        </span>
      </div>
      {visible.length === 0 ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">
          {labels.recentChatsEmpty}
        </p>
      ) : (
        <div className="flex flex-col">
          {visible.map((chat, index) => (
            <OverviewChatRow
              key={chat.id}
              chat={chat}
              showDivider={index > 0}
              onOpen={() => onOpenChat?.(chat)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

const OverviewFileRow = ({
  file,
  showDivider,
  onOpen,
}: {
  file: AssistantOverviewFileItem;
  showDivider: boolean;
  onOpen?: () => void;
}) => (
  <div className={showDivider ? "border-t border-border/50" : undefined}>
    <button
      type="button"
      data-slot="assistant-overview-file-item"
      onClick={onOpen}
      className={assistantOverviewRowButtonClass}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <OverviewFileKindIcon kind={file.kind} />
        <span className="truncate text-xs font-medium text-foreground">{file.name}</span>
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
        {file.createdAt}
      </span>
    </button>
  </div>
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
}: OverviewGeneratedFilesCardProps) => {
  const visible = files.slice(0, 3);
  const extraCount = Math.max(0, files.length - visible.length);
  return (
    <section data-slot="assistant-overview-files" className={assistantOverviewCardClass}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Files className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-medium text-foreground">{labels.generatedFilesTitle}</h2>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {extraCount > 0
            ? `另有 ${formatOverviewNumber(extraCount, formatValue)} 份`
            : formatOverviewNumber(files.length, formatValue)}
        </span>
      </div>
      {visible.length === 0 ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">
          {labels.generatedFilesEmpty}
        </p>
      ) : (
        <div className="flex flex-col">
          {visible.map((file, index) => (
            <OverviewFileRow
              key={file.id}
              file={file}
              showDivider={index > 0}
              onOpen={() => onOpenFile?.(file)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
