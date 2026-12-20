import ProjectCardBasicDemo from "@/demos/project-card/basic";
import ProjectCardClassicDemo from "@/demos/project-card/classic";
import type { ComponentDoc } from "./registry.types";

export const PROJECT_CARD_DOC: ComponentDoc = {
  slug: "project-card",
  name: "Project Card",
  description:
    "集成进度环、行内状态选择器、成员头像栈与可展开子任务清单的项目卡片，支持点击或悬停展开检查清单并实时更新完成率。",
  category: "display",
  registryName: "project-card",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { ProjectCard } from "@/components/ui/project-card";

<ProjectCard
  title="Agent 推理控制台 v2.4"
  tasks={tasks}
  onTasksChange={setTasks}
  status="on-track"
  statuses={statuses}
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 进度环、状态切换与任务清单",
      description:
        'surface="clean" 风格：勾选下方任务实时驱动进度环百分比，点击右上角状态徽章可在弹窗内切换项目健康度。',
      file: "project-card/basic.tsx",
      Demo: ProjectCardBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 双层托盘卡片表面",
      description:
        'surface="classic" 风格：外层柔和托盘包裹内层白色主体卡片，底部嵌入成员与行动栏。',
      file: "project-card/classic.tsx",
      Demo: ProjectCardClassicDemo,
      directory: false,
    },
  ],
  api: [
    { name: "title", type: "string", defaultValue: "必填", description: "项目名称。" },
    {
      name: "tasks / onTasksChange",
      type: "ProjectTask[] / (tasks: ProjectTask[]) => void",
      defaultValue: "必填",
      description: "子任务列表及勾选状态变更回调。",
    },
    {
      name: "status / statuses / onStatusChange",
      type: "string / ProjectOption[] / (id: string) => void",
      defaultValue: "—",
      description: "当前状态与可选状态菜单项。",
    },
    {
      name: "due / members / action",
      type: "string / ProjectMember[] / { label: string; onClick: () => void }",
      defaultValue: "—",
      description: "截止日期文案、成员头像栈与底部快捷按钮。",
    },
    {
      name: "trigger / open / defaultOpen / onOpenChange",
      type: '"click" | "hover" / boolean',
      defaultValue: '"click" / false',
      description: "任务列表展开方式及受控/初始展开态。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "任务勾选与状态选择菜单均使用原生按钮与语义状态属性（aria-pressed / aria-expanded），支持完整键盘操作。",
    "展开过渡遵循 prefers-reduced-motion，勾选状态同步更新进度环与文本计数。",
  ],
};
