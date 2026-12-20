"use client";

/**
 * TeamMembersBlock：由 Card、AvatarStack、SpringSelect、SettleModal、Badge 与 DataState 组合的团队成员权限管理区块。
 * 成员数据由使用者经 data（可配合 adapter）提供；邀请、改角色与移除只回调，不在内部改写成员列表。
 */
import { cn } from "@matt-ui/utils";
import { UserPlus } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { AvatarStack } from "../avatar-stack/index.js";
import { Badge } from "../badge/index.js";
import { Button } from "../button/index.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../card/index.js";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import {
  DEFAULT_TEAM_MEMBERS_BLOCK_LABELS,
  useControllable,
  useMemberDerived,
} from "./team-members-block.model.js";
import type {
  TeamMemberItem,
  TeamMembersBlockLabels,
  TeamMembersBlockProps,
} from "./team-members-block.types.js";
import { InviteDialog, MemberList, Toolbar } from "./team-members-parts.js";

const EMPTY_MEMBERS: TeamMemberItem[] = [];

interface TeamHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  members: TeamMemberItem[];
  showCount: boolean;
  maxSeats?: number;
  labels: TeamMembersBlockLabels;
  onInviteClick?: () => void;
}

const TeamHeader = ({ members, maxSeats, labels, ...props }: TeamHeaderProps) => {
  const seatLimitReached = maxSeats !== undefined && members.length >= maxSeats;
  return (
    <CardHeader
      data-slot="team-members-header"
      className="flex flex-col gap-4 border-b border-solid border-border/75 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{props.title}</CardTitle>
          {props.showCount && (
            <Badge variant="secondary" size="sm" className="font-mono tabular-nums">
              {maxSeats === undefined
                ? labels.memberCount(members.length)
                : labels.seatCount(members.length, maxSeats)}
            </Badge>
          )}
        </div>
        {props.description && (
          <CardDescription className="mt-1">{props.description}</CardDescription>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {members.length > 0 && (
          <AvatarStack
            items={members.map((m) => ({
              ...m,
              initials: m.initials ?? Array.from(m.name.trim())[0]?.toUpperCase(),
            }))}
            max={4}
            size="sm"
          />
        )}
        {props.onInviteClick && (
          <Button
            size="sm"
            variant="primary"
            radius="pill"
            disabled={seatLimitReached}
            onClick={props.onInviteClick}
          >
            <UserPlus className="size-3.5" />
            <span>{seatLimitReached ? labels.seatsFull : labels.invite}</span>
          </Button>
        )}
      </div>
    </CardHeader>
  );
};

const useTeamState = <TSource,>(props: TeamMembersBlockProps<TSource>) => {
  const members = useAdaptedData(props) ?? EMPTY_MEMBERS;
  const [query, setQuery] = useControllable(
    props.query,
    props.defaultQuery ?? "",
    props.onQueryChange,
  );
  const [roleFilter, setRoleFilter] = useControllable<string | null>(
    props.roleFilter,
    props.defaultRoleFilter ?? null,
    props.onRoleFilterChange,
  );
  const [inviteOpen, setInviteOpen] = useControllable(
    props.inviteOpen,
    props.defaultInviteOpen ?? false,
    props.onInviteOpenChange,
  );
  const derived = useMemberDerived(members, query, roleFilter, props.roles);
  const labels = useMemo(
    () => ({ ...DEFAULT_TEAM_MEMBERS_BLOCK_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    members,
    query,
    setQuery,
    roleFilter,
    setRoleFilter,
    inviteOpen,
    setInviteOpen,
    labels,
    ...derived,
  };
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: TeamMembersBlockProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    labels: _labels,
    title: _title,
    description: _description,
    roles: _roles,
    variant: _variant,
    compact: _compact,
    maxSeats: _maxSeats,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    roleFilter: _roleFilter,
    defaultRoleFilter: _defaultRoleFilter,
    onRoleFilterChange: _onRoleFilterChange,
    inviteOpen: _inviteOpen,
    defaultInviteOpen: _defaultInviteOpen,
    onInviteOpenChange: _onInviteOpenChange,
    onInvite: _onInvite,
    onRoleChange: _onRoleChange,
    onRemove: _onRemove,
    className: _className,
    ...rest
  } = props;
  return rest;
}

type TeamState = ReturnType<typeof useTeamState>;

const MemberRegion = <TSource,>({
  props,
  state,
  status,
}: {
  props: TeamMembersBlockProps<TSource>;
  state: TeamState;
  status: DataStatus;
}) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={state.labels}
  >
    <Toolbar
      query={state.query}
      onQueryChange={state.setQuery}
      roles={state.roleOptions}
      roleFilter={state.roleFilter}
      roleCounts={state.roleCounts}
      total={state.members.length}
      labels={state.labels}
      onRoleFilterChange={state.setRoleFilter}
    />
    <MemberList
      members={state.visible}
      roles={state.roleOptions}
      compact={props.compact ?? false}
      labels={state.labels}
      onRoleChange={props.onRoleChange}
      onRemove={props.onRemove}
      onReset={() => {
        state.setQuery("");
        state.setRoleFilter(null);
      }}
    />
  </DataState>
);

export const TeamMembersBlock = <TSource = TeamMemberItem[],>(
  props: TeamMembersBlockProps<TSource>,
) => {
  const state = useTeamState(props);
  const { labels } = state;
  const status = resolveDataStatus(props.status, state.members.length === 0);
  const { onInvite } = props;

  return (
    <Card
      {...nativeDivProps(props)}
      variant={props.variant ?? "default"}
      data-slot="team-members-block"
      data-status={status}
      className={cn("w-full border-border/80 dark:border-white/10", props.className)}
    >
      <TeamHeader
        title={props.title ?? labels.title}
        description={props.description}
        members={state.members}
        showCount={status === "success"}
        maxSeats={props.maxSeats}
        labels={labels}
        onInviteClick={onInvite && (() => state.setInviteOpen(true))}
      />
      <CardContent data-slot="team-members-content" className="flex flex-col gap-4 pt-5 pb-6">
        <MemberRegion props={props} state={state} status={status} />
      </CardContent>
      {onInvite && (
        <InviteDialog
          open={state.inviteOpen}
          roles={state.roleOptions}
          existingEmails={state.existingEmails}
          labels={labels}
          onOpenChange={state.setInviteOpen}
          onSubmit={onInvite}
        />
      )}
    </Card>
  );
};
