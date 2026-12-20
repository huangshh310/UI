import SetupGuideBasicDemo from "@/demos/setup-guide/basic";
import SetupGuideClassicDemo from "@/demos/setup-guide/classic";
import type { ComponentDoc } from "./registry.types";

export const SETUP_GUIDE_DOC: ComponentDoc = {
  slug: "setup-guide",
  name: "Setup Guide",
  description:
    "分组渐进式初始化清单，按阶段折叠与顺序推进任务，支持逐项勾选完成、组间自动展开衔接及头部进度统计。",
  category: "navigation",
  registryName: "setup-guide",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { SetupGuide } from "@/components/ui/setup-guide";

<SetupGuide
  title="工作区初始化向导"
  groups={groups}
  onChange={(doneIds) => console.log(doneIds)}
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 分组进度与顺序解锁",
      description:
        'surface="clean" 风格：自动展开首个未完成分组，勾选当前步骤后平滑衔接下一阶段，全部完成呈现就绪反馈。',
      file: "setup-guide/basic.tsx",
      Demo: SetupGuideBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 柔和托盘与圆润步骤分组",
      description:
        'surface="classic" 风格：外层托盘表面配合内层分组卡片，适合仪表盘右上角引导挂件。',
      file: "setup-guide/classic.tsx",
      Demo: SetupGuideClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "groups",
      type: "SetupGroup[]",
      defaultValue: "必填",
      description: "阶段分组数组，每组包含标题与子任务列表。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"配置指南"',
      description: "卡片标题与区域无障碍名称。",
    },
    {
      name: "onChange",
      type: "(done: string[]) => void",
      defaultValue: "—",
      description: "任务勾选变化时回传当前全部已完成任务 id。",
    },
    {
      name: "onEdit / onClose",
      type: "() => void",
      defaultValue: "—",
      description: "可选右上角编辑与关闭操作回调。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "分组折叠头采用原生按钮与 aria-expanded 属性，子任务使用带状态语义的交互控件。",
    "进度更新同时通过文本计数呈现，展开收起动画遵循 prefers-reduced-motion。",
  ],
};
