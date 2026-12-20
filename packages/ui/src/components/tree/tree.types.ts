import type { ReactNode, Ref } from "react";

export type TreeVariant = "card" | "ghost";

export type TreeSurface = "default" | "clean" | "classic";

export type TreeDensity = "compact" | "comfortable";

/**
 * 勾选回报的取值策略："leaf" 只列叶子、"trunk" 只列最外层全选分支、
 * "branch" 列所有全选项、"independent" 各项独立不级联。
 */
export type TreeCheckStrategy = "leaf" | "trunk" | "branch" | "independent";

/** 组件内部生成的全部文案 */
export interface TreeLabels {
  /** 未提供 ariaLabel 时树控件的无障碍名称 */
  tree: string;
  /** 空分支（children: []）展开时的占位文案 */
  empty: string;
  /** 懒加载分支失败时的行内提示；点击该行或在该行按展开键即重试 */
  loadFailed: string;
}

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  /** 分支展开时可选替换图标（如打开的文件夹图标） */
  openIcon?: ReactNode;
  badge?: string;
  /** 行尾轻量辅助元信息（如文件大小、日期或数量），适合 clean / classic 表面 */
  meta?: string;
  disabled?: boolean;
  children?: TreeNode[];
  /** 标记为分支但子节点尚未加载，配合 loadChildren 异步拉取 */
  hasChildren?: boolean;
}

export interface TreeProps {
  /** 树形层级数据 */
  nodes: TreeNode[];
  /** 受控选中节点 id */
  value?: string | null;
  /** 初始选中节点 id */
  defaultValue?: string | null;
  /** 选中节点变化回调 */
  onValueChange?: (value: string | null) => void;
  /** 默认展开的分支 id 列表 */
  defaultExpanded?: string[];
  /** 受控展开的分支 id 列表，传入后展开状态由外部接管 */
  expanded?: string[];
  /** 展开状态变化回调 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 是否为每项渲染三态复选框（与选中态相互独立），空格键切换焦点项 */
  checkable?: boolean;
  /** 受控勾选 id 列表，语义由 checkStrategy 决定 */
  checked?: string[];
  /** 初始勾选 id 列表，分支代表其全部后代 */
  defaultChecked?: string[];
  /** 勾选变化回调 */
  onCheckedChange?: (checked: string[]) => void;
  /** 勾选级联与回报策略 */
  checkStrategy?: TreeCheckStrategy;
  /**
   * 展开 hasChildren 且尚无子节点的分支时异步加载其子节点。
   * 加载中箭头替换为加载态，失败行内提示可点击重试；成功结果内部缓存。
   */
  loadChildren?: (nodeId: string) => Promise<TreeNode[]>;
  /** 容器外观：卡片容器或无边框侧栏模式 */
  variant?: TreeVariant;
  /** 视觉表面：default 保留原有信号色高亮，clean/classic 提供中性选中与分层缩进 */
  surface?: TreeSurface;
  /** 行高密度 */
  density?: TreeDensity;
  /** 是否显示层级缩进参考线 */
  showGuides?: boolean;
  /** 树控件无障碍名称，缺省为 labels.tree */
  ariaLabel?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<TreeLabels>;
  /** 自定义容器类名 */
  className?: string;
  /** React 19 自动透传的容器 ref */
  ref?: Ref<HTMLDivElement>;
}
