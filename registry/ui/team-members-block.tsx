// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TeamMembersBlock：由 Card、AvatarStack、SpringSelect、SettleModal、Badge 与 DataState 组合的团队成员权限管理区块。
 * 成员数据由使用者经 data（可配合 adapter）提供；邀请、改角色与移除只回调，不在内部改写成员列表。
 */

import { AvatarStack } from "@/components/ui/avatar-stack";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { EmptyState } from "@/components/ui/empty-state";
import { SettleModal } from "@/components/ui/settle-modal";
import { SpringSelect } from "@/components/ui/spring-select";
import { cn } from "@/lib/utils";
import { Search, Trash2, UserPlus } from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const TEAM_STATUS_DOT_CLASS: Record<TeamMemberStatus, string> = {
  online: "bg-success",
  busy: "bg-warning",
  offline: "bg-muted-foreground/45",
};
export type TeamMemberStatus = "online" | "busy" | "offline";

export type TeamMembersVariant = "default" | "elevated" | "subtle";

/** 角色徽章的视觉变体 */
export type TeamRoleBadgeVariant = "soft" | "secondary" | "outline";

/** 角色选项：角色体系由使用者定义 */
export interface TeamRoleOption {
  /** 角色标识，与 TeamMemberItem.role 对应 */
  value: string;
  /** 角色显示名 */
  label: string;
  /** 角色徽章变体，默认 secondary */
  badge?: TeamRoleBadgeVariant;
}

/** 成员条目 */
export interface TeamMemberItem {
  id: string;
  name: string;
  email: string;
  /** 角色标识，对应 roles 中的 value */
  role: string;
  /** 头像缩写，缺省取姓名首字 */
  initials?: string;
  status?: TeamMemberStatus;
}

/** 邀请表单提交载荷：成员 id 由使用者在 onInvite 中生成 */
export interface TeamMemberInvitePayload {
  name: string;
  email: string;
  role: string;
}

/** 组件内部文案，状态文案继承 DataStateLabels */
export interface TeamMembersBlockLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  /** 未设置席位上限时的人数徽章 */
  memberCount: (count: number) => string;
  /** 设置席位上限时的席位徽章 */
  seatCount: (count: number, max: number) => string;
  /** 邀请按钮 */
  invite: string;
  /** 席位已满时的邀请按钮 */
  seatsFull: string;
  /** 搜索框无障碍名称 */
  search: string;
  /** 搜索框占位文字 */
  searchPlaceholder: string;
  /** 角色筛选组无障碍名称 */
  roleFilter: string;
  /** 「全部角色」筛选项 */
  allRoles: string;
  /** 角色下拉框无障碍名称 */
  changeRole: (name: string) => string;
  /** 移除按钮无障碍名称 */
  remove: (name: string) => string;
  /** 筛选无结果标题 */
  noResults: string;
  /** 筛选无结果说明 */
  noResultsDescription: string;
  /** 重置筛选按钮 */
  resetFilters: string;
  /** 在线状态 */
  online: string;
  /** 忙碌状态 */
  busy: string;
  /** 离线状态 */
  offline: string;
  /** 邀请弹窗标题 */
  inviteTitle: string;
  /** 邀请弹窗说明 */
  inviteDescription: string;
  /** 姓名字段标签 */
  inviteName: string;
  /** 姓名字段占位 */
  inviteNamePlaceholder: string;
  /** 邮箱字段标签 */
  inviteEmail: string;
  /** 邮箱字段占位 */
  inviteEmailPlaceholder: string;
  /** 角色字段标签 */
  inviteRole: string;
  /** 取消按钮 */
  inviteCancel: string;
  /** 提交按钮 */
  inviteSubmit: string;
  /** 邮箱重复时的表单错误 */
  duplicateEmail: string;
}

interface TeamMembersBlockBaseProps
  extends DataStatusProps, Omit<ComponentProps<"div">, "title" | "children"> {
  /** 区块标题，默认 labels.title */
  title?: ReactNode;
  /** 区块副标题 */
  description?: ReactNode;
  /** 角色选项；缺省时按成员数据中出现的角色推导 */
  roles?: TeamRoleOption[];
  /** 卡片视觉变体 */
  variant?: TeamMembersVariant;
  /** 是否使用紧凑行高 */
  compact?: boolean;
  /** 可选最大席位数，传入后在头部展示席位占比并在满员时禁用邀请 */
  maxSeats?: number;
  /** 受控搜索关键字 */
  query?: string;
  /** 非受控初始搜索关键字 */
  defaultQuery?: string;
  /** 搜索关键字变化回调 */
  onQueryChange?: (query: string) => void;
  /** 受控角色筛选，null 表示全部角色 */
  roleFilter?: string | null;
  /** 非受控初始角色筛选 */
  defaultRoleFilter?: string | null;
  /** 角色筛选变化回调 */
  onRoleFilterChange?: (role: string | null) => void;
  /** 受控邀请弹窗打开状态 */
  inviteOpen?: boolean;
  /** 非受控初始邀请弹窗打开状态 */
  defaultInviteOpen?: boolean;
  /** 邀请弹窗打开状态变化回调 */
  onInviteOpenChange?: (open: boolean) => void;
  /** 邀请提交回调；未提供时不渲染邀请入口 */
  onInvite?: (payload: TeamMemberInvitePayload) => void;
  /** 角色变更回调；未提供时角色只读展示 */
  onRoleChange?: (id: string, role: string) => void;
  /** 移除成员回调；未提供时不渲染移除按钮 */
  onRemove?: (id: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<TeamMembersBlockLabels>;
}

export type TeamMembersBlockProps<TSource = TeamMemberItem[]> = TeamMembersBlockBaseProps &
  DataSourceProps<TeamMemberItem[], TSource>;
export const DEFAULT_TEAM_MEMBERS_BLOCK_LABELS: TeamMembersBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无团队成员",
  title: "团队成员与权限",
  memberCount: (count) => `${count} 人`,
  seatCount: (count, max) => `${count} / ${max} 席`,
  invite: "邀请成员",
  seatsFull: "席位已满",
  search: "搜索团队成员",
  searchPlaceholder: "按姓名或邮箱筛选…",
  roleFilter: "按角色筛选",
  allRoles: "全部",
  changeRole: (name) => `切换 ${name} 的角色`,
  remove: (name) => `移除 ${name}`,
  noResults: "没有匹配的团队成员",
  noResultsDescription: "尝试清空搜索条件或切换角色筛选。",
  resetFilters: "重置筛选",
  online: "在线",
  busy: "专注中",
  offline: "离线",
  inviteTitle: "邀请新成员",
  inviteDescription: "填写成员信息并选择默认角色。",
  inviteName: "成员姓名",
  inviteNamePlaceholder: "请输入姓名",
  inviteEmail: "成员邮箱",
  inviteEmailPlaceholder: "name@example.com",
  inviteRole: "默认角色",
  inviteCancel: "取消",
  inviteSubmit: "发送邀请",
  duplicateEmail: "该邮箱已在团队成员列表中",
};

/** 受控值优先，未受控时回退到内部状态；每次变化都回调 */
const useControllable = <T,>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] => {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const setValue = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, setValue];
};

const filterMembers = (members: TeamMemberItem[], query: string, roleFilter: string | null) => {
  const keyword = query.trim().toLowerCase();
  return members.filter(
    (m) =>
      (roleFilter === null || m.role === roleFilter) &&
      (!keyword ||
        m.name.toLowerCase().includes(keyword) ||
        m.email.toLowerCase().includes(keyword)),
  );
};

const countRoles = (members: TeamMemberItem[]) => {
  const counts = new Map<string, number>();
  for (const m of members) counts.set(m.role, (counts.get(m.role) ?? 0) + 1);
  return counts;
};

/** 成员数据的派生集合：可见成员、角色计数与已存在邮箱 */
const useMemberDerived = (
  members: TeamMemberItem[],
  query: string,
  roleFilter: string | null,
  roles: TeamRoleOption[] | undefined,
) => {
  const visible = useMemo(
    () => filterMembers(members, query, roleFilter),
    [members, query, roleFilter],
  );
  const roleCounts = useMemo(() => countRoles(members), [members]);
  // 未提供 roles 时按成员数据中出现的顺序推导角色选项
  const roleOptions = useMemo<TeamRoleOption[]>(
    () =>
      roles ??
      Array.from(new Set(members.map((m) => m.role)), (value) => ({ value, label: value })),
    [roles, members],
  );
  const existingEmails = useMemo(
    () => new Set(members.map((m) => m.email.toLowerCase())),
    [members],
  );
  return { visible, roleCounts, roleOptions, existingEmails };
};
const TextField = ({
  label,
  value,
  placeholder,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: string;
  onChange: (next: string) => void;
}) => {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        type={type}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-9.5 rounded-xl border border-solid border-border/80 bg-background px-3 text-sm text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-1 focus:ring-ring focus:ring-inset dark:border-white/12 dark:bg-card"
      />
    </div>
  );
};

interface InviteDialogProps {
  open: boolean;
  roles: TeamRoleOption[];
  existingEmails: Set<string>;
  labels: TeamMembersBlockLabels;
  onOpenChange: (next: boolean) => void;
  onSubmit: (payload: TeamMemberInvitePayload) => void;
}

const useInviteFormState = ({
  roles,
  existingEmails,
  labels,
  onOpenChange,
  onSubmit,
}: InviteDialogProps) => {
  const initialRole = roles[0]?.value ?? "";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(initialRole);
  const [formError, setFormError] = useState<string | null>(null);

  const resetAndClose = (next: boolean) => {
    if (!next) {
      setName("");
      setEmail("");
      setRole(initialRole);
      setFormError(null);
    }
    onOpenChange(next);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) return;
    if (existingEmails.has(trimmedEmail.toLowerCase())) {
      setFormError(labels.duplicateEmail);
      return;
    }
    onSubmit({ name: trimmedName, email: trimmedEmail, role: role || initialRole });
    resetAndClose(false);
  };

  const changeEmail = (next: string) => {
    setEmail(next);
    setFormError(null);
  };

  return {
    name,
    setName,
    email,
    changeEmail,
    role,
    setRole,
    formError,
    resetAndClose,
    handleSubmit,
  };
};

const InviteDialog = (props: InviteDialogProps) => {
  const { labels } = props;
  const f = useInviteFormState(props);
  return (
    <SettleModal
      open={props.open}
      onOpenChange={f.resetAndClose}
      title={labels.inviteTitle}
      description={labels.inviteDescription}
    >
      <form onSubmit={f.handleSubmit} className="flex flex-col gap-3.5">
        <TextField
          label={labels.inviteName}
          value={f.name}
          placeholder={labels.inviteNamePlaceholder}
          onChange={f.setName}
        />
        <TextField
          label={labels.inviteEmail}
          type="email"
          value={f.email}
          placeholder={labels.inviteEmailPlaceholder}
          onChange={f.changeEmail}
        />
        {f.formError && (
          <p role="alert" className="m-0 text-xs text-destructive">
            {f.formError}
          </p>
        )}
        {props.roles.length > 0 && (
          <SpringSelect
            label={labels.inviteRole}
            options={props.roles}
            value={f.role}
            onValueChange={(next) => next && f.setRole(next)}
          />
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={() => f.resetAndClose(false)}>
            {labels.inviteCancel}
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {labels.inviteSubmit}
          </Button>
        </div>
      </form>
    </SettleModal>
  );
};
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

const Toolbar = ({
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

const MemberList = ({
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
