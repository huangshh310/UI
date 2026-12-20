import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type SetupGuideSurface = "clean" | "classic";

export interface SetupTask {
  id: string;
  label: string;
  /** 非受控模式下的初始完成状态；受控时以 done 属性为准 */
  done?: boolean;
}

export interface SetupGroup {
  id: string;
  title: string;
  tasks: SetupTask[];
}

/** 组件数据模型：按顺序推进的任务分组 */
export type SetupGuideData = readonly SetupGroup[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SetupGuideLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  edit: string;
  expand: string;
  collapse: string;
  close: string;
  /** 进度条的无障碍名称 */
  progress: string;
  /** 完成计数 */
  count: (completed: number, total: number) => string;
}

export interface SetupGuideBaseProps
  extends Omit<ComponentProps<"article">, "onChange" | "title" | "children">, DataStatusProps {
  /** 标题，默认 labels.title；同时作为卡片的可访问名称 */
  title?: ReactNode;
  /** 受控的已完成任务 id */
  done?: readonly string[];
  /** 非受控的初始已完成任务 id；省略时取任务的 done 字段 */
  defaultDone?: readonly string[];
  /** 勾选或取消任务时回调全部已完成任务 id */
  onDoneChange?: (done: string[]) => void;
  /** 受控的展开分组 id，null 表示全部折叠 */
  openGroup?: string | null;
  /** 非受控的初始展开分组；省略时展开首个未完成分组 */
  defaultOpenGroup?: string | null;
  /** 展开分组变化时回调；组内全部完成后自动展开下一未完成组也会触发 */
  onOpenGroupChange?: (groupId: string | null) => void;
  /** 受控的整体折叠状态 */
  minimized?: boolean;
  /** 非受控的初始折叠状态 */
  defaultMinimized?: boolean;
  onMinimizedChange?: (minimized: boolean) => void;
  /** 提供时标题栏渲染编辑按钮 */
  onEdit?: () => void;
  /** 提供时标题栏渲染关闭按钮 */
  onClose?: () => void;
  surface?: SetupGuideSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<SetupGuideLabels>;
}

export type SetupGuideProps<TSource = SetupGuideData> = SetupGuideBaseProps &
  DataSourceProps<SetupGuideData, TSource>;
