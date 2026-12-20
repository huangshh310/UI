/**
 * SettingsBlock 的类型定义：数据模型、偏好状态、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { AvatarStackItem } from "../avatar-stack/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";
import type { SpringSelectOption } from "../spring-select/index.js";

export type SettingsBlockVariant = "default" | "elevated" | "sectioned";

/** 可选部署区域：沿用 SpringSelect 选项结构（label、description、badge、dot 等） */
export type SettingsBlockRegion = SpringSelectOption;

/** 协作成员：沿用 AvatarStack 条目结构，status 为 "online" 时计入在线人数 */
export type SettingsBlockMember = AvatarStackItem;

/** SettingsBlock 的数据模型：由使用者提供的区域选项与协作成员 */
export interface SettingsBlockData {
  /** 可选部署区域 */
  regions: SettingsBlockRegion[];
  /** 拥有发布权限的协作成员；为空时不渲染成员分节 */
  members: SettingsBlockMember[];
}

/** 工作区偏好的表单值 */
export interface WorkspaceSettingsState {
  region: string;
  releaseAlert: boolean;
  auditAlert: boolean;
}

/** SettingsBlock 内部生成的文案；继承数据状态文案 */
export interface SettingsBlockLabels extends DataStateLabels {
  regionTitle: string;
  regionDescription: string;
  /** 区域选择器的可见标签与可访问名称 */
  regionField: string;
  membersTitle: string;
  membersOnline: (count: number) => string;
  membersSummary: (count: number) => string;
  notificationsTitle: string;
  releaseAlert: string;
  releaseAlertDescription: string;
  auditAlert: string;
  auditAlertDescription: string;
  /** 保存栏：存在未保存更改 */
  dirty: string;
  /** 保存栏：保存成功 */
  saved: string;
  /** 保存栏：无更改时的提示 */
  idle: string;
  reset: string;
  save: string;
}

export interface SettingsBlockBaseProps
  extends
    Omit<ComponentProps<"div">, "title" | "children" | "defaultValue" | "onChange" | "onReset">,
    DataStatusProps {
  /** 面板视觉风格：标准发丝单卡、浮层阴影或分节卡片组 */
  variant?: SettingsBlockVariant;
  /** 面板标题 */
  title?: ReactNode;
  /** 面板副标题描述 */
  description?: ReactNode;
  /** 受控偏好值 */
  value?: WorkspaceSettingsState;
  /** 非受控初始偏好值，未指定的字段：region 为 ""，告警开关为 true */
  defaultValue?: Partial<WorkspaceSettingsState>;
  /** 偏好值变化回调（编辑与重置都会触发） */
  onValueChange?: (value: WorkspaceSettingsState) => void;
  /** 紧凑密度模式 */
  compact?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<SettingsBlockLabels>;
  /** 点击保存时回调当前偏好值；未提供时不渲染保存栏 */
  onSave?: (value: WorkspaceSettingsState) => void;
  /** 重置到上次保存的值后回调 */
  onReset?: (value: WorkspaceSettingsState) => void;
}

export type SettingsBlockProps<TSource = SettingsBlockData> = SettingsBlockBaseProps &
  DataSourceProps<SettingsBlockData, TSource>;
