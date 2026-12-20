/**
 * TeamMembersBlock 的类型定义：成员数据模型、角色选项、事件载荷、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
