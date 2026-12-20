import type { ComponentProps } from "react";

export type AvatarStackSize = "xs" | "sm" | "md" | "lg";
export type AvatarStackRing = "card" | "background" | "none";
export type AvatarStackSpacing = "tight" | "normal" | "loose";
export type AvatarStackStatus = "online" | "busy" | "away" | "offline";

export interface AvatarStackItem {
  id: string;
  name: string;
  role?: string;
  src?: string;
  initials?: string;
  status?: AvatarStackStatus;
}

/** 组件内部生成的文案；含变量的文案为函数 */
export interface AvatarStackLabels {
  /** 在线状态的读屏文案 */
  status: Record<AvatarStackStatus, string>;
  /** 头像悬停提示：姓名与可选角色 */
  tooltip: (name: string, role?: string) => string;
  /** +N 溢出徽章的无障碍名称 */
  overflow: (count: number) => string;
  /** +N 溢出徽章悬停时列出的被折叠成员 */
  overflowNames: (names: string[]) => string;
}

export interface AvatarStackProps extends Omit<ComponentProps<"div">, "children"> {
  /** 成员头像列表 */
  items: AvatarStackItem[];
  /** 最多展示几个头像，超出部分折叠为 +N */
  max?: number;
  /** 尺寸预设 */
  size?: AvatarStackSize;
  /** 描边圆环底色（匹配所在容器背景） */
  ring?: AvatarStackRing;
  /** 头像叠放紧密度 */
  spacing?: AvatarStackSpacing;
  /** 是否启用悬停浮起交互 */
  interactive?: boolean;
  /** 点击单个头像时的回调 */
  onItemClick?: (item: AvatarStackItem) => void;
  /** 点击 +N 溢出计数徽章时的回调，参数为被折叠的成员 */
  onOverflowClick?: (hiddenItems: AvatarStackItem[]) => void;
  /** 提示浮层触发延迟（毫秒） */
  tooltipDelay?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<AvatarStackLabels>;
}
