"use client";

/**
 * TeamMembersBlock 的成员行、工具栏与成员列表子组件。
 */
import { cn } from "@matt-ui/utils";
import { Search, Trash2 } from "lucide-react";
import { Badge } from "../badge/index.js";
import { Button } from "../button/index.js";
import { EmptyState } from "../empty-state/index.js";
import { SpringSelect } from "../spring-select/index.js";
import type {
  TeamMemberItem,
  TeamMembersBlockLabels,
  TeamRoleOption,
} from "./team-members-block.types.js";
import { TEAM_STATUS_DOT_CLASS } from "./team-members-block.variants.js";

export { InviteDialog } from "./team-members-invite-dialog.js";

const MemberIdentity = ({
  member,
  role,
  compact,
  labels,
}: {
  member: TeamMemberItem;
  role: TeamRoleOption | undefined;
  compact: boolean;
  labels: TeamMembersBlockLabels;
}) => {
  const status = member.status ?? "offline";
  return (
    <div data-slot="team-member-identity" className="flex min-w-0 items-center gap-3">
      <span className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-solid border-border/80 bg-secondary font-sans text-xs font-semibold text-foreground dark:border-white/12">
        {member.initials ?? Array.from(member.name)[0] ?? "?"}
        <span
          aria-hidden="true"
          title={labels[status]}
          className={cn(
            "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-card",
            TEAM_STATUS_DOT_CLASS[status],
          )}
        />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="m-0 truncate text-sm font-medium text-foreground">{member.name}</p>
          <Badge variant={role?.badge ?? "secondary"} size="sm">
            {role?.label ?? member.role}
          </Badge>
          <span className={cn("text-[11px] text-muted-foreground", compact ? "sr-only" : "")}>
            {labels[status]}
          </span>
        </div>
        <p className="m-0 truncate font-mono text-xs text-muted-foreground">{member.email}</p>
      </div>
    </div>
  );
};

interface MemberRowProps {
  member: TeamMemberItem;
  roles: TeamRoleOption[];
  compact: boolean;
  labels: TeamMembersBlockLabels;
  onRoleChange?: (id: string, role: string) => void;
  onRemove?: (id: string) => void;
}

const MemberRow = ({ member, roles, compact, labels, onRoleChange, onRemove }: MemberRowProps) => (
  <div
    data-slot="team-member-row"
    className={cn(
      "flex flex-wrap items-center justify-between gap-3 border-b border-solid border-border/75 transition-colors last:border-b-0 hover:bg-secondary/35 dark:border-white/10 dark:hover:bg-secondary/25",
      compact ? "px-3.5 py-2.5" : "px-4 py-3.5",
    )}
  >
    <MemberIdentity
      member={member}
      role={roles.find((r) => r.value === member.role)}
      compact={compact}
      labels={labels}
    />
    {(onRoleChange || onRemove) && (
      <div className="flex items-center gap-2">
        {onRoleChange && (
          <div className="w-30">
            <SpringSelect
              aria-label={labels.changeRole(member.name)}
              options={roles}
              value={member.role}
              onValueChange={(next) => next && onRoleChange(member.id, next)}
            />
          </div>
        )}
        {onRemove && (
          <Button
            size="icon"
            variant="ghost"
            aria-label={labels.remove(member.name)}
            onClick={() => onRemove(member.id)}
          >
            <Trash2 className="size-4 text-muted-foreground" />
          </Button>
        )}
      </div>
    )}
  </div>
);

interface RoleFilterRailProps {
  roles: TeamRoleOption[];
  roleFilter: string | null;
  roleCounts: Map<string, number>;
  total: number;
  labels: TeamMembersBlockLabels;
  onRoleFilterChange: (next: string | null) => void;
}

const FILTER_BUTTON_CLASS =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 px-2.5 font-sans text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
const FILTER_ACTIVE_CLASS =
  "bg-card text-foreground shadow-xs ring-1 ring-border/70 dark:ring-white/12";
const FILTER_IDLE_CLASS = "bg-transparent text-muted-foreground hover:text-foreground";

const RoleFilterRail = (props: RoleFilterRailProps) => {
  const options = [
    { value: null, label: props.labels.allRoles, count: props.total },
    ...props.roles.map((r) => ({ ...r, count: props.roleCounts.get(r.value) ?? 0 })),
  ];
  return (
    <fieldset
      aria-label={props.labels.roleFilter}
      data-slot="team-members-role-filter"
      className="m-0 flex min-w-0 flex-wrap items-center gap-1 rounded-xl border border-solid border-border/80 bg-secondary/55 p-1 dark:border-white/10 dark:bg-secondary/35"
    >
      {options.map((option) => {
        const active = props.roleFilter === option.value;
        return (
          <button
            key={option.value ?? ""}
            type="button"
            aria-pressed={active}
            onClick={() => props.onRoleFilterChange(option.value)}
            className={cn(FILTER_BUTTON_CLASS, active ? FILTER_ACTIVE_CLASS : FILTER_IDLE_CLASS)}
          >
            <span>{option.label}</span>
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {option.count}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
};

export const Toolbar = ({
  query,
  onQueryChange,
  ...filter
}: RoleFilterRailProps & { query: string; onQueryChange: (next: string) => void }) => (
  <div
    data-slot="team-members-toolbar"
    className="flex flex-wrap items-center justify-between gap-3"
  >
    <label className="flex h-9.5 w-full items-center gap-2 rounded-xl border border-solid border-border/80 bg-background px-3 text-sm transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset sm:w-64 dark:border-white/10 dark:bg-card">
      <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <input
        type="search"
        aria-label={filter.labels.search}
        placeholder={filter.labels.searchPlaceholder}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="w-full border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
      />
    </label>
    <RoleFilterRail {...filter} />
  </div>
);

export const MemberList = ({
  members,
  onReset,
  ...row
}: Omit<MemberRowProps, "member"> & { members: TeamMemberItem[]; onReset: () => void }) => {
  if (members.length === 0) {
    return (
      <EmptyState
        compact
        title={row.labels.noResults}
        description={row.labels.noResultsDescription}
        action={
          <Button size="sm" variant="outline" onClick={onReset}>
            {row.labels.resetFilters}
          </Button>
        }
      />
    );
  }
  return (
    <div
      data-slot="team-members-list"
      className="overflow-hidden rounded-2xl border border-solid border-border/80 bg-card/60 dark:border-white/10"
    >
      {members.map((member) => (
        <MemberRow key={member.id} member={member} {...row} />
      ))}
    </div>
  );
};
