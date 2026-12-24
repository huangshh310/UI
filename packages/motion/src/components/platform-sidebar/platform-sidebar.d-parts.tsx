import { cn } from "@matt-ui/utils";
import { Bell, ChevronsUpDown, Home, PanelLeft, Search } from "lucide-react";
import { type KeyboardEvent as ReactKeyboardEvent } from "react";
import { buildNotificationsAriaLabel, hasUnreadNotifications } from "./platform-sidebar.a-model.js";
import { PlatformAgentPixelMark, PlatformWorkspaceLogo } from "./platform-sidebar.b-icons.js";
import type {
  PlatformModeOption,
  PlatformNotifications,
  PlatformSidebarLabels,
  PlatformWorkspace,
} from "./platform-sidebar.types.js";
import { platformToolBtnClass } from "./platform-sidebar.variants.js";

function PlatformWorkspaceTrigger({
  workspace,
  labels,
}: {
  workspace: PlatformWorkspace;
  labels: PlatformSidebarLabels;
}) {
  const content = (
    <>
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
        <PlatformWorkspaceLogo logo={workspace.logo} />
      </span>
      <span className="min-w-0 truncate text-[15px] leading-5 font-medium tracking-[-0.01em] text-foreground">
        {workspace.name}
      </span>
    </>
  );

  if (!workspace.onSwitch) {
    return <div className="flex h-8 min-w-0 flex-1 items-center gap-2 pr-1.5 pl-1">{content}</div>;
  }
  return (
    <button
      type="button"
      aria-label={`${labels.workspaceSwitchLabel}：${workspace.name}`}
      onClick={workspace.onSwitch}
      className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent pr-1.5 pl-1 text-left transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {content}
      <ChevronsUpDown
        size={14}
        strokeWidth={1.6}
        aria-hidden="true"
        className="shrink-0 text-muted-foreground"
      />
    </button>
  );
}

function PlatformNotificationBtn({
  notifications,
  labels,
}: {
  notifications: PlatformNotifications;
  labels: PlatformSidebarLabels;
}) {
  const showUnread = hasUnreadNotifications(notifications);
  return (
    <button
      type="button"
      aria-label={buildNotificationsAriaLabel(notifications, labels)}
      title={labels.notificationsLabel}
      onClick={notifications.onOpen}
      className={platformToolBtnClass("md")}
    >
      <Bell size={16} strokeWidth={1.6} aria-hidden="true" />
      {showUnread ? (
        <span
          aria-hidden="true"
          data-unread-dot=""
          className="absolute top-1 right-1 size-1.5 rounded-full bg-destructive ring-[1.5px] ring-sidebar"
        />
      ) : null}
    </button>
  );
}

export interface PlatformHeaderProps {
  workspace: PlatformWorkspace;
  notifications?: PlatformNotifications;
  onSearch?: () => void;
  collapsed: boolean;
  labels: PlatformSidebarLabels;
  onToggleCollapse: () => void;
}

export function PlatformHeader(p: PlatformHeaderProps) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-0.5">
      {!p.collapsed ? <PlatformWorkspaceTrigger workspace={p.workspace} labels={p.labels} /> : null}
      <div
        className={cn("flex shrink-0 items-center gap-0.5", p.collapsed && "w-full justify-center")}
      >
        {!p.collapsed && p.notifications ? (
          <PlatformNotificationBtn notifications={p.notifications} labels={p.labels} />
        ) : null}
        {!p.collapsed && p.onSearch ? (
          <button
            type="button"
            aria-label={p.labels.searchLabel}
            title={p.labels.searchLabel}
            onClick={p.onSearch}
            className={platformToolBtnClass("md")}
          >
            <Search size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          aria-expanded={!p.collapsed}
          aria-label={p.collapsed ? p.labels.expandLabel : p.labels.collapseLabel}
          title={p.collapsed ? p.labels.expandLabel : p.labels.collapseLabel}
          onClick={p.onToggleCollapse}
          className={platformToolBtnClass(p.collapsed ? "lg" : "md")}
        >
          <PanelLeft size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function ModeTabButton({
  option,
  selected,
  onClick,
  onKeyDown,
}: {
  option: PlatformModeOption;
  selected: boolean;
  onClick: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        "relative z-10 inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-transparent px-2.5 text-[13px] font-medium transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {option.agent ? (
        <PlatformAgentPixelMark />
      ) : (
        <Home size={15} strokeWidth={1.6} aria-hidden="true" />
      )}
      <span className="truncate">{option.label}</span>
    </button>
  );
}

export function PlatformModeSwitcher({
  modes,
  activeModeId,
  labels,
  onSelectMode,
}: {
  modes: readonly PlatformModeOption[];
  activeModeId: string;
  labels: PlatformSidebarLabels;
  onSelectMode: (id: string) => void;
}) {
  if (modes.length !== 2) return null;
  const activeIdx = modes[1]?.id === activeModeId ? 1 : 0;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const target = modes[activeIdx === 0 ? 1 : 0];
    if (target) onSelectMode(target.id);
  };

  return (
    <div
      role="tablist"
      aria-label={labels.modeSwitchLabel}
      data-mode-index={activeIdx}
      className="relative grid shrink-0 grid-cols-2 gap-1 rounded-[10px] p-0.5"
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-4px)] rounded-lg bg-card",
          "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
          "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          activeIdx === 1 ? "translate-x-[calc(100%+4px)]" : "translate-x-0",
        )}
      />
      {modes.map((opt) => (
        <ModeTabButton
          key={opt.id}
          option={opt}
          selected={opt.id === modes[activeIdx]?.id}
          onClick={() => onSelectMode(opt.id)}
          onKeyDown={onKeyDown}
        />
      ))}
    </div>
  );
}
