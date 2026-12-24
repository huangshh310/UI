import { useId, useState } from "react";
import { extractOpsInitials, isSafeOpsAvatarUrl } from "./agent-ops-sidebar.a-model.js";
import {
  DefaultWorkspaceGlyph,
  renderNavGlyph,
  SettingsGlyph,
  SidebarFoldGlyph,
} from "./agent-ops-sidebar.b-icons.js";
import type {
  AgentOpsNavItem,
  AgentOpsSidebarTextLabels,
  AgentOpsUser,
  AgentOpsWorkspace,
} from "./agent-ops-sidebar.types.js";
import {
  navBadgeClass,
  navKbdClass,
  navRowButtonClass,
  sidebarIconBtnClass,
} from "./agent-ops-sidebar.variants.js";

function WorkspaceBrandButton({
  workspace,
  onClick,
}: {
  workspace: AgentOpsWorkspace;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent pr-1.5 pl-1 text-left transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
        {workspace.logo ?? <DefaultWorkspaceGlyph />}
      </span>
      <span className="truncate text-[15px] leading-5 font-medium tracking-tight text-foreground">
        {workspace.name}
      </span>
    </button>
  );
}

export function SidebarHeader({
  workspace,
  collapsed,
  labels,
  onWorkspaceClick,
  onToggleCollapse,
}: {
  workspace: AgentOpsWorkspace;
  collapsed: boolean;
  labels: AgentOpsSidebarTextLabels;
  onWorkspaceClick?: () => void;
  onToggleCollapse: () => void;
}) {
  if (collapsed) {
    return (
      <header className="flex h-8 shrink-0 items-center justify-center">
        <button
          type="button"
          aria-label={labels.expandLabel}
          aria-expanded={false}
          onClick={onToggleCollapse}
          className={sidebarIconBtnClass("lg")}
        >
          <SidebarFoldGlyph collapsed={true} />
        </button>
      </header>
    );
  }
  return (
    <header className="flex h-8 shrink-0 items-center gap-1">
      <WorkspaceBrandButton workspace={workspace} onClick={onWorkspaceClick} />
      <button
        type="button"
        aria-label={labels.collapseLabel}
        aria-expanded={true}
        onClick={onToggleCollapse}
        className={`ml-auto ${sidebarIconBtnClass("md")}`}
      >
        <SidebarFoldGlyph collapsed={false} />
      </button>
    </header>
  );
}

function NavRowTrailing({ item }: { item: AgentOpsNavItem }) {
  if (item.shortcut) return <kbd className={navKbdClass()}>{item.shortcut}</kbd>;
  if (item.count === undefined) return null;
  if (item.badge) return <span className={navBadgeClass()}>{item.count}</span>;
  return <span className="text-xs leading-4 text-muted-foreground tabular-nums">{item.count}</span>;
}

interface NavListRowProps {
  item: AgentOpsNavItem;
  activeId: string;
  collapsed: boolean;
  onSelectNav: (item: AgentOpsNavItem) => void;
  onQuickFind?: () => void;
}

function CollapsedNavRow({
  item,
  active,
  onClick,
}: {
  item: AgentOpsNavItem;
  active: boolean;
  onClick: () => void;
}) {
  const showDot = Boolean(item.badge && item.count);
  const iconTone = active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground";
  return (
    <li>
      <button
        type="button"
        title={item.label}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        onClick={onClick}
        className={navRowButtonClass(active, true)}
      >
        <span className={`inline-flex size-4 shrink-0 items-center justify-center ${iconTone}`}>
          {renderNavGlyph(item.icon)}
        </span>
        {showDot ? (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-info"
          />
        ) : null}
      </button>
    </li>
  );
}

function NavListRow({ item, activeId, collapsed, onSelectNav, onQuickFind }: NavListRowProps) {
  const selectable = item.selectable ?? !item.shortcut;
  const active = selectable && activeId === item.id;
  const handleClick = () => (selectable ? onSelectNav(item) : onQuickFind?.());

  if (collapsed) return <CollapsedNavRow item={item} active={active} onClick={handleClick} />;
  const iconTone = active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground";

  return (
    <li>
      <button
        type="button"
        aria-current={active ? "page" : undefined}
        onClick={handleClick}
        className={navRowButtonClass(active, false)}
      >
        <span className={`inline-flex size-4 shrink-0 items-center justify-center ${iconTone}`}>
          {renderNavGlyph(item.icon)}
        </span>
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <span className="ml-auto inline-flex shrink-0 items-center">
          <NavRowTrailing item={item} />
        </span>
      </button>
    </li>
  );
}

export function PrimaryNavList({
  items,
  activeId,
  collapsed,
  labels,
  onSelectNav,
  onQuickFind,
}: {
  items: readonly AgentOpsNavItem[];
  activeId: string;
  collapsed: boolean;
  labels: AgentOpsSidebarTextLabels;
  onSelectNav: (item: AgentOpsNavItem) => void;
  onQuickFind?: () => void;
}) {
  const navId = useId();
  if (items.length === 0) return null;

  return (
    <nav aria-label={`${labels.primaryNavLabel} ${navId}`}>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {items.map((item) => (
          <NavListRow
            key={item.id}
            item={item}
            activeId={activeId}
            collapsed={collapsed}
            onSelectNav={onSelectNav}
            onQuickFind={onQuickFind}
          />
        ))}
      </ul>
    </nav>
  );
}

function UserAvatar({ name, avatar }: { name: string; avatar?: string }) {
  const [imgFailed, setImgFailed] = useState(false);
  if (!imgFailed && isSafeOpsAvatarUrl(avatar)) {
    return (
      <img
        src={avatar}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
        className="size-8 shrink-0 rounded-full object-cover shadow-[0_0_0_0.5px_var(--ui-border)]"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      {extractOpsInitials(name)}
    </span>
  );
}

export function UserFooter({
  user,
  collapsed,
  labels,
  onSettingsClick,
}: {
  user: AgentOpsUser;
  collapsed: boolean;
  labels: AgentOpsSidebarTextLabels;
  onSettingsClick?: () => void;
}) {
  if (collapsed) {
    return (
      <footer className="flex shrink-0 justify-center pt-2" title={`${user.name} · ${user.role}`}>
        <UserAvatar name={user.name} avatar={user.avatar} />
      </footer>
    );
  }
  return (
    <footer className="flex shrink-0 items-center gap-2.5 border-t border-border/70 px-1 pt-2.5">
      <UserAvatar name={user.name} avatar={user.avatar} />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        <p className="m-0 mt-0.5 truncate text-xs leading-4 text-muted-foreground">{user.role}</p>
      </div>
      <button
        type="button"
        aria-label={labels.settingsLabel}
        onClick={onSettingsClick}
        className={sidebarIconBtnClass("md", true)}
      >
        <SettingsGlyph />
      </button>
    </footer>
  );
}
