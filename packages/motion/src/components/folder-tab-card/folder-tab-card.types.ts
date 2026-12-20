import type { ComponentProps, ReactNode } from "react";

/** 文件夹卡片外框与材质变体 */
export type FolderTabCardVariant = "default" | "elevated" | "tinted";

export interface FolderTabItem {
  /** 标签唯一标识 */
  id: string;
  /** 标签标题 */
  label: string;
  /** 底部突出展示的等宽统计指标 */
  metric?: string;
  /** 统计指标辅助说明 */
  caption?: string;
  /** 可选标签前置图标 */
  icon?: ReactNode;
  /** 可选标签右侧徽标文本（如 NEW、46） */
  badge?: string;
  /** 标签对应的主体内容 */
  content: ReactNode;
}

/** 组件内部生成的全部文案 */
export interface FolderTabCardLabels {
  /** 标签列表的无障碍名称 */
  tabList: string;
}

export interface FolderTabCardProps extends Omit<ComponentProps<"div">, "children"> {
  /** 文件夹标签页数组 */
  tabs: FolderTabItem[];
  /** 受控的当前激活项 id */
  activeTab?: string;
  /** 非受控的初始激活项 id，默认第一项 */
  defaultActiveTab?: string;
  /** 激活项变化时调用，参数为新激活项 id */
  onActiveTabChange?: (tabId: string) => void;
  /** 材质与层级风格：默认 / 抬升 / 钴蓝微染 */
  variant?: FolderTabCardVariant;
  /** 覆盖组件内部文案 */
  labels?: Partial<FolderTabCardLabels>;
}
