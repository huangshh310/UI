"use client";

/**
 * AppShell 侧边栏项目树与嵌套会话列表：悬停旋转展开箭头、未读蓝点与置顶操作淡入。
 */
import { ChevronRight, Folder, Pin } from "lucide-react";
import { useState } from "react";
import { cn } from "@matt-ui/utils";
import type {
  AppShellChatItem,
  AppShellLabels,
  AppShellProjectItem,
} from "./app-shell-inset.types.js";
import { appShellNavItemClass } from "./app-shell-inset.variants.js";

const ChatBranchRow = ({
  chat,
  labels,
  onSelectChat,
  onPinChat,
}: {
  chat: AppShellChatItem;
  labels: AppShellLabels;
  onSelectChat?: (chatId: string) => void;
  onPinChat?: (chatId: string, pinned: boolean) => void;
}) => (
  <div className="group relative flex h-[28px] items-center gap-1 rounded-lg transition-colors duration-(--ui-duration-fast) hover:bg-accent/70">
    <button
      type="button"
      onClick={() => onSelectChat?.(chat.id)}
      className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2 py-1 text-left text-[12.5px] text-muted-foreground outline-none group-hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <span className="truncate">{chat.title}</span>
      {chat.pinned && (
        <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
      )}
    </button>
    {onPinChat && (
      <button
        type="button"
        aria-label={chat.pinned ? labels.unpinChat : labels.pinChat}
        onClick={() => onPinChat(chat.id, !chat.pinned)}
        className={cn(
          "box-border mr-0.5 inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-opacity duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
          chat.pinned
            ? "text-info opacity-100"
            : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
        )}
      >
        <Pin className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const ProjectLeafRow = ({
  project,
  active,
  onSelect,
}: {
  project: AppShellProjectItem;
  active: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-current={active ? "page" : undefined}
    onClick={onSelect}
    className={appShellNavItemClass}
  >
    <span className="inline-flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
      {project.icon ?? <Folder className="size-3.5" />}
    </span>
    <span className="min-w-0 flex-1 truncate">{project.label}</span>
  </button>
);

export interface ProjectChatBranchProps {
  project: AppShellProjectItem;
  chats: readonly AppShellChatItem[];
  activeNav: string;
  labels: AppShellLabels;
  onSelectNav: (id: string) => void;
  onSelectChat?: (id: string) => void;
  onPinChat?: (id: string, pinned: boolean) => void;
}

const ProjectToggleRow = ({
  project,
  expanded,
  onToggle,
}: {
  project: AppShellProjectItem;
  expanded: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={expanded}
    onClick={onToggle}
    className={cn(appShellNavItemClass, "group")}
  >
    <span
      className="relative inline-flex size-4 shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      <span className="transition-opacity duration-(--ui-duration-fast) group-hover:opacity-0">
        {project.icon ?? <Folder className="size-3.5" />}
      </span>
      <ChevronRight
        className={cn(
          "absolute size-3.5 opacity-0 transition-all duration-(--ui-duration-fast) group-hover:opacity-100",
          expanded && "rotate-90",
        )}
      />
    </span>
    <span className="min-w-0 flex-1 truncate">{project.label}</span>
  </button>
);

export const ProjectChatBranch = ({
  project,
  chats,
  activeNav,
  labels,
  onSelectNav,
  onSelectChat,
  onPinChat,
}: ProjectChatBranchProps) => {
  const [expanded, setExpanded] = useState(true);
  const projectChats = chats.filter((chat) => chat.projectId === project.id);

  if (projectChats.length === 0) {
    return (
      <ProjectLeafRow
        project={project}
        active={activeNav === project.id}
        onSelect={() => onSelectNav(project.id)}
      />
    );
  }

  return (
    <div className="space-y-0.5">
      <ProjectToggleRow
        project={project}
        expanded={expanded}
        onToggle={() => setExpanded((prev) => !prev)}
      />
      {expanded && (
        <div className="space-y-0.5 pl-5">
          {projectChats.map((chat) => (
            <ChatBranchRow
              key={chat.id}
              chat={chat}
              labels={labels}
              onSelectChat={onSelectChat}
              onPinChat={onPinChat}
            />
          ))}
        </div>
      )}
    </div>
  );
};
