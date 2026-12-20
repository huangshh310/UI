import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ProjectCardSurface = "clean" | "classic";

export type ProjectStatusTone = "red" | "amber" | "green" | "blue" | "violet" | "gray";

export interface ProjectTask {
  id: string;
  label: string;
  done?: boolean;
  assignee?: string;
}

export interface ProjectOption {
  id: string;
  label: string;
  tone?: ProjectStatusTone;
  icon?: ReactNode;
}

export interface ProjectMember {
  name: string;
  avatar?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ProjectCardData {
  title: string;
  tasks: ProjectTask[];
  /** 当前项目状态 ID（匹配 statuses 中的 id） */
  status?: string;
  /** 截止日期（Date / 时间戳 / ISO 字符串或已格式化文案） */
  due?: Date | string | number;
  members?: ProjectMember[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ProjectCardLabels extends DataStateLabels {
  defaultTitle: string;
  duePrefix: (due: string) => string;
  ringProgress: (done: number, total: number) => string;
  filterMember: (name: string) => string;
  memberProgress: (name: string, done: number, total: number) => string;
  allDone: string;
  remainingTasks: (count: number) => string;
  assigneePrefix: (name: string) => string;
  openAction: string;
}

export interface ProjectCardBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 非成功态下的卡片标题（成功态默认使用 data.title，也可由 title 覆盖） */
  title?: ReactNode;
  statuses?: ProjectOption[];
  /** 受控的当前项目业务状态 */
  projectStatus?: string;
  /** 非受控的初始项目业务状态 */
  defaultProjectStatus?: string;
  onProjectStatusChange?: (id: string) => void;
  /** 子任务勾选变更回调 */
  onTasksChange?: (tasks: ProjectTask[]) => void;
  /** 底部快捷操作回调；未提供时不渲染入口 */
  onOpenProject?: (project: ProjectCardData) => void;
  /** 覆盖底部提示区文案 */
  hint?: ReactNode;
  trigger?: "hover" | "click";
  /** 受控展开状态 */
  open?: boolean;
  /** 非受控初始展开状态 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 受控的当前筛选成员名 */
  selectedMember?: string | null;
  /** 非受控的初始筛选成员名 */
  defaultSelectedMember?: string | null;
  onSelectedMemberChange?: (member: string | null) => void;
  /** 覆盖日期格式化（仅当 due 为可解析日期时调用） */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ProjectCardLabels>;
  surface?: ProjectCardSurface;
}

export type ProjectCardProps<TSource = ProjectCardData> = ProjectCardBaseProps &
  DataSourceProps<ProjectCardData, TSource>;
