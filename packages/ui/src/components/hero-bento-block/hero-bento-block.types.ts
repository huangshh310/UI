/**
 * HeroBentoBlock 的类型定义：首屏内容槽、Bento 特性卡数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { AvatarStackItem } from "../avatar-stack/index.js";
import type { BadgeVariant } from "../badge/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type HeroBentoVariant = "default" | "spotlight" | "minimal";
export type HeroBentoAlign = "start" | "center";
/** 特性卡在宽容器（@2xl）下横跨的列数 */
export type HeroBentoSpan = 1 | 2 | 3;

/** 特性卡角标 */
export interface HeroBentoBadge {
  label: ReactNode;
  /** 徽章表面，默认 outline */
  variant?: BadgeVariant;
  /** 是否显示状态圆点 */
  dot?: boolean;
}

/** 特性卡中的大号指标读数 */
export interface HeroBentoMetric {
  /** 已格式化的读数，例如 "12ms" */
  value: ReactNode;
  /** 读数下方的说明 */
  label?: ReactNode;
}

/** 特性卡中的进度条 */
export interface HeroBentoProgress {
  value: number;
  max?: number;
  /** 进度条标签（同时作为可访问名称） */
  label: string;
}

/** 单张 Bento 特性卡 */
export interface HeroBentoFeature {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** 左上角图标，装饰性，组件自动对辅助技术隐藏 */
  icon?: ReactNode;
  badges?: HeroBentoBadge[];
  metric?: HeroBentoMetric;
  progress?: HeroBentoProgress;
  /** 宽容器下横跨的列数，默认 1 */
  span?: HeroBentoSpan;
}

/** 组件数据模型：Bento 特性卡与背书成员 */
export interface HeroBentoData {
  features: HeroBentoFeature[];
  /** 背书头像；提供时在操作区旁渲染头像叠放 */
  members?: AvatarStackItem[];
}

/** 组件内部生成的文案 */
export interface HeroBentoBlockLabels extends DataStateLabels {
  /** 主按钮文字 */
  primaryAction: string;
  /** 次按钮文字 */
  secondaryAction: string;
}

export interface HeroBentoBlockBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 主标题 */
  headline: ReactNode;
  /** 顶部公告徽章；省略时不渲染 */
  announcement?: ReactNode;
  /** 主标题 HTML 标题层级，默认 h2 */
  headingAs?: "h1" | "h2" | "h3";
  /** 副标题描述 */
  subheadline?: ReactNode;
  /** 头像叠放旁的背书文案 */
  socialProof?: ReactNode;
  /** 视觉风格：标准中性高光、品牌蓝聚光或极简发丝 */
  variant?: HeroBentoVariant;
  /** 首屏文字与操作区对齐方式 */
  align?: HeroBentoAlign;
  /** 紧凑内边距密度 */
  compact?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<HeroBentoBlockLabels>;
  /** 主操作；未提供时不渲染主按钮 */
  onPrimaryClick?: () => void;
  /** 次操作；未提供时不渲染次按钮 */
  onSecondaryClick?: () => void;
}

export type HeroBentoBlockProps<TSource = HeroBentoData> = HeroBentoBlockBaseProps &
  DataSourceProps<HeroBentoData, TSource>;
