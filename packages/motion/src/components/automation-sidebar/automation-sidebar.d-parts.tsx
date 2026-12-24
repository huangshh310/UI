import { cn } from "@matt-ui/utils";
import { ChevronsUpDown, PanelLeft, Plus, Search, Settings } from "lucide-react";
import {
  AUTOMATION_USAGE_HIGH_RATIO,
  computeUsageRatio,
  formatAutomationUsageCount,
  userInitials,
} from "./automation-sidebar.a-model.js";
import { AutomationWorkspaceLogo } from "./automation-sidebar.b-icons.js";
import type {
  AutomationCreateAction,
  AutomationSidebarLabels,
  AutomationSidebarSurface,
  AutomationUsageMeter,
  AutomationUser,
  AutomationWorkspace,
} from "./automation-sidebar.types.js";
import {
  automationCreateBtnClass,
  automationIconBtnClass,
  automationUsageCardClass,
} from "./automation-sidebar.variants.js";

function WorkspaceBadgeContent({ workspace }: { workspace: AutomationWorkspace }) {
  return (
    <>
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
        <AutomationWorkspaceLogo logo={workspace.logo} />
      </span>
      <span className="min-w-0 truncate text-[13px] font-medium text-foreground">
        {workspace.name}
      </span>
      {workspace.plan ? (
        <span className="shrink-0 rounded-full bg-foreground/[0.06] px-1.5 text-[11px] leading-[18px] font-medium text-muted-foreground">
          {workspace.plan}
        </span>
      ) : null}
    </>
  );
}

export function AutomationHeader({
  workspace,
  collapsed,
  labels,
  onToggleCollapse,
}: {
  workspace: AutomationWorkspace;
  collapsed: boolean;
  labels: AutomationSidebarLabels;
  onToggleCollapse: () => void;
}) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-1 px-0.5">
      {!collapsed ? (
        workspace.onSwitch ? (
          <button
            type="button"
            aria-label={`${labels.workspaceSwitchLabel}：${workspace.name}`}
            onClick={workspace.onSwitch}
            className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent pr-1.5 pl-1 text-left transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <WorkspaceBadgeContent workspace={workspace} />
            <ChevronsUpDown
              size={14}
              strokeWidth={1.6}
              aria-hidden="true"
              className="ml-auto shrink-0 text-muted-foreground"
            />
          </button>
        ) : (
          <div className="flex h-8 min-w-0 flex-1 items-center gap-2 pr-1.5 pl-1">
            <WorkspaceBadgeContent workspace={workspace} />
          </div>
        )
      ) : null}
      <button
        type="button"
        aria-expanded={!collapsed}
        aria-label={collapsed ? labels.expandLabel : labels.collapseLabel}
        title={collapsed ? labels.expandLabel : labels.collapseLabel}
        onClick={onToggleCollapse}
        className={cn(automationIconBtnClass(collapsed ? "lg" : "md"), collapsed && "mx-auto")}
      >
        <PanelLeft size={16} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </div>
  );
}

export function AutomationActionRow({
  create,
  onSearch,
  collapsed,
  labels,
}: {
  create?: AutomationCreateAction;
  onSearch?: () => void;
  collapsed: boolean;
  labels: AutomationSidebarLabels;
}) {
  if (!create && (!onSearch || collapsed)) return null;
  return (
    <div className="flex h-8 shrink-0 items-center gap-1.5 px-0.5">
      {create ? (
        <button
          type="button"
          aria-label={collapsed ? create.label : undefined}
          title={create.label}
          onClick={create.onClick}
          className={automationCreateBtnClass(collapsed)}
        >
          <Plus size={15} strokeWidth={1.9} aria-hidden="true" />
          {!collapsed ? <span className="truncate">{create.label}</span> : null}
        </button>
      ) : null}
      {!collapsed && onSearch ? (
        <button
          type="button"
          aria-label={labels.searchLabel}
          title={labels.searchLabel}
          onClick={onSearch}
          className={automationIconBtnClass("lg", true)}
        >
          <Search size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

function UsageCardFooter({ usage }: { usage: AutomationUsageMeter }) {
  if (!usage.detail && !usage.action) return null;
  return (
    <div className="flex items-center justify-between gap-2 text-xs leading-4">
      <span className="truncate text-muted-foreground">{usage.detail ?? ""}</span>
      {usage.action ? (
        <button
          type="button"
          onClick={usage.action.onClick}
          className="shrink-0 cursor-pointer rounded-[5px] border-0 bg-transparent px-1 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {usage.action.label}
        </button>
      ) : null}
    </div>
  );
}

export function AutomationUsageCard({
  usage,
  surface,
}: {
  usage: AutomationUsageMeter;
  surface: AutomationSidebarSurface;
}) {
  const ratio = computeUsageRatio(usage.used, usage.limit);
  const isHigh = ratio >= AUTOMATION_USAGE_HIGH_RATIO;
  const fullSummary = `${usage.used.toLocaleString("zh-CN")} / ${usage.limit.toLocaleString("zh-CN")}`;

  return (
    <div
      data-usage-card=""
      data-high={isHigh ? "true" : undefined}
      className={automationUsageCardClass(surface)}
    >
      <div className="flex items-baseline justify-between gap-2 text-[13px] leading-5">
        <span className="truncate font-medium text-foreground">{usage.label}</span>
        <span title={fullSummary} className="shrink-0 text-xs tabular-nums">
          <span className="font-medium text-foreground">
            {formatAutomationUsageCount(usage.used)}
          </span>
          <span className="text-muted-foreground">
            {" "}
            / {formatAutomationUsageCount(usage.limit)}
          </span>
        </span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-foreground/[0.07]">
        <div
          data-usage-bar=""
          data-high={isHigh ? "true" : undefined}
          style={{ width: `${(ratio * 100).toFixed(1)}%` }}
          className={cn(
            "h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
            isHigh ? "bg-palette-pink" : "bg-palette-blue",
          )}
        />
      </div>
      <UsageCardFooter usage={usage} />
    </div>
  );
}

function AutomationAvatar({ user }: { user: AutomationUser }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className="size-7 shrink-0 rounded-full object-cover ring-1 ring-border"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-foreground ring-1 ring-border"
    >
      {userInitials(user.name)}
    </span>
  );
}

export function AutomationUserFooter({
  user,
  collapsed,
  labels,
}: {
  user: AutomationUser;
  collapsed: boolean;
  labels: AutomationSidebarLabels;
}) {
  if (collapsed) {
    return (
      <div title={user.name} className="mx-auto flex items-center justify-center py-0.5">
        <AutomationAvatar user={user} />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2.5 px-0.5 pt-0.5">
      <AutomationAvatar user={user} />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        {user.detail ? (
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">{user.detail}</p>
        ) : null}
      </div>
      {user.onSettings ? (
        <button
          type="button"
          aria-label={labels.settingsLabel}
          title={labels.settingsLabel}
          onClick={user.onSettings}
          className={automationIconBtnClass("md")}
        >
          <Settings size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
