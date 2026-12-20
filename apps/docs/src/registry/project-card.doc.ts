import type { ComponentDoc } from "./registry.types";

export const PROJECT_CARD_DOC: ComponentDoc = {
  slug: "project-card",
  name: "Project Card",
  description:
    "集成进度环、行内状态选择器、成员头像栈与可展开子任务清单的项目卡片；数据由使用者提供并支持 adapter 转换、加载 / 空 / 错误状态与打开项目回调。",
  category: "display",
  registryName: "project-card",
  usage: `import { ProjectCard, type ProjectCardData } from "@/components/ui/project-card";

interface IssueProject {
  name: string;
  health: string;
  deadline: string;
  items: { id: string; title: string; done: boolean }[];
}

const toProject = (src: IssueProject): ProjectCardData => ({
  title: src.name,
  status: src.health,
  due: src.deadline,
  tasks: src.items.map((item) => ({ id: item.id, label: item.title, done: item.done })),
});

export function SprintCard({ project, isLoading, error, refetch, openBoard }: {
  project?: IssueProject;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openBoard: (title: string) => void;
}) {
  return (
    <ProjectCard
      title="迭代任务卡"
      data={project}
      adapter={toProject}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onOpenProject={(p) => openBoard(p.title)}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 进度环、状态切换与任务清单",
      description:
        'surface="clean" 风格：勾选下方任务实时驱动进度环百分比，点击状态徽章可原位切换项目健康度。',
      file: "project-card/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 展示加载骨架、空态与带重试的错误态，卡片标题框架保持可见。",
      file: "project-card/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入项目跟踪系统结构",
      description: "直接传入后端原始项目结构并经 adapter 转换，同时演示日期格式化与文案覆盖。",
      file: "project-card/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 双层托盘卡片表面",
      description: 'surface="classic" 风格：外层柔和托盘包裹内层主体卡片，底部嵌入提示与行动按钮。',
      file: "project-card/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ProjectCardData | TSource",
      defaultValue: "—",
      description: "项目数据，包含 title、tasks 及可选 status、due、members；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ProjectCardData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ProjectCardData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "data.title",
      description: "覆盖卡片标题，同时作为非成功态的标题展示。",
    },
    {
      name: "statuses",
      type: "ProjectOption[]",
      defaultValue: "DEFAULT_PROJECT_STATUSES",
      description: "可选项目业务状态列表。",
    },
    {
      name: "projectStatus",
      type: "string",
      defaultValue: "—",
      description: "受控的当前项目业务状态 ID。",
    },
    {
      name: "defaultProjectStatus",
      type: "string",
      defaultValue: "data.status",
      description: "非受控的初始项目业务状态 ID。",
    },
    {
      name: "hint",
      type: "ReactNode",
      defaultValue: "自动计算剩余任务数",
      description: "覆盖底部状态提示文案。",
    },
    {
      name: "trigger",
      type: '"click" | "hover"',
      defaultValue: '"hover"',
      description: "子任务列表展开触发方式。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始展开状态。",
    },
    {
      name: "selectedMember",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前筛选成员名称。",
    },
    {
      name: "defaultSelectedMember",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始筛选成员名称。",
    },
    {
      name: "formatDate",
      type: "(date: Date) => string",
      defaultValue: "Intl.DateTimeFormat",
      description: "覆盖截止日期格式化规则（仅对 Date / 时间戳 / ISO 字符串生效）。",
    },
    {
      name: "labels",
      type: "Partial<ProjectCardLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖截止前缀、成员筛选、剩余任务、行动按钮与状态文案。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "onTasksChange",
      type: "(tasks: ProjectTask[]) => void",
      defaultValue: "—",
      description: "子任务勾选状态变化时触发。",
    },
    {
      name: "onProjectStatusChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换项目业务状态时触发。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "卡片展开或折叠时触发。",
    },
    {
      name: "onSelectedMemberChange",
      type: "(member: string | null) => void",
      defaultValue: "—",
      description: "切换成员筛选时触发。",
    },
    {
      name: "onOpenProject",
      type: "(project: ProjectCardData) => void",
      defaultValue: "—",
      description: "点击底部行动按钮时触发；未提供时不渲染入口。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "卡片通过 aria-labelledby 关联标题，加载态标记 aria-busy，错误态以 role=alert 提示。",
    "任务勾选、成员筛选与状态切换按钮均带 aria-pressed / aria-expanded 语义，按 Escape 可逐级关闭。",
    "展开与勾选动画遵循 prefers-reduced-motion。",
  ],
};
