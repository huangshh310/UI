import { AgentOverlapMapBasic } from "@/demos/agent-overlap-map/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_OVERLAP_MAP_DOC: ComponentDoc = {
  slug: "agent-overlap-map",
  name: "AgentOverlapMap",
  description:
    "以左右双列智能体芯片与居中冲突徽章呈现团队成员 AI 智能体的文件、配置与任务冲突，按紧急度分色并以平滑贝塞尔曲线相连。",
  category: "ai",
  registryName: "agent-overlap-map",
  dependencies: ["clsx", "tailwind-merge"],
  usage: `import { AgentOverlapMap, type OverlapConflict, type OverlapPerson } from "@/components/ui/agent-overlap-map";

const people: OverlapPerson[] = [
  { id: "priya", name: "Priya Nair", note: "定价页与套餐席位上限" },
  { id: "lena", name: "Lena Vogel", note: "账单邮件模板" },
  { id: "jonas", name: "Jonas Weber", note: "引导流程" },
];

const conflicts: OverlapConflict[] = [
  {
    id: "c1",
    label: "配置冲突",
    title: "Priya 的智能体将 Pro 席位调高到 50，而 Lena 的账单邮件仍写 25",
    severity: "high",
    sides: [
      { personId: "priya", agentName: "Claude Code", harness: "claude" },
      { personId: "lena", agentName: "Codex", harness: "codex" },
    ],
  },
];

export function Overlaps() {
  return <AgentOverlapMap people={people} conflicts={conflicts} />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "多成员智能体冲突图谱",
      description:
        "9 个活跃智能体分布在左右两侧，8 项冲突按紧急程度居中排列并以贝塞尔曲线相连；悬停或聚焦任意项聚焦相关链路，点击展开完整说明与涉及成员。",
      file: "agent-overlap-map/basic.tsx",
      Demo: AgentOverlapMapBasic,
    },
  ],
  api: [
    {
      name: "people",
      type: "OverlapPerson[]",
      defaultValue: "必填",
      description: "团队成员列表（含 id、name、note），未涉及任何冲突的成员会在底部显示为已同步。",
    },
    {
      name: "conflicts",
      type: "OverlapConflict[]",
      defaultValue: "必填",
      description: "当前开放冲突列表（含 id、label、title、severity 与 sides）。",
    },
    {
      name: "harnesses",
      type: "Record<string, OverlapHarness>",
      defaultValue: "-",
      description: "按 harness 键配置对应智能体框架的名称与图标。",
    },
    {
      name: "selectedConflictId / selectedPersonId / highlightedConflictId",
      type: "string | null",
      defaultValue: "-",
      description: "受控模式下当前展开详情的冲突、成员或高亮聚焦的冲突 ID。",
    },
    {
      name: "onSelectConflict / onSelectPerson / onHighlightConflict",
      type: "(id: string | null) => void",
      defaultValue: "-",
      description: "详情卡片打开/关闭以及指针悬停或键盘聚焦冲突时触发。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "-",
      description: "图谱区域最小高度（px），随智能体与冲突数量自动增长。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"智能体冲突图谱"',
      description: "卡片标题与区域可访问名称。",
    },
  ],
  accessibility: [
    "所有智能体芯片与冲突徽章均为带 aria-expanded 的原生按钮，支持 Enter / Space 打开详情卡。",
    "按 Escape 关闭详情卡并将焦点还原至触发按钮，点击外部区域同样关闭。",
    "悬停与键盘聚焦均高亮当前冲突曲线并弱化其余项；曲线与像素标识均标记 aria-hidden。",
    "紧急度同时通过颜色、线型（轻微为虚线）与文字标签（需决策 / 需关注 / 轻微）表达。",
  ],
};
