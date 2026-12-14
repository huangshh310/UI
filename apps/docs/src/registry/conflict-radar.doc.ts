import ConflictRadarBasicDemo from "@/demos/conflict-radar/basic";
import type { ComponentDoc } from "./registry.types";

export const CONFLICT_RADAR_DOC: ComponentDoc = {
  slug: "conflict-radar",
  name: "Conflict Radar",
  description:
    "每个智能体一列、每个文件一行的并行编辑雷达：重叠编辑标为冲突并连线，点击冲突行比较各智能体的一句话方案，全部选定且完成后 Merge。",
  category: "ai",
  registryName: "conflict-radar",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-14",
  usage: `import { ConflictRadar } from "@/components/ui/conflict-radar";

export function Branches({ agents, files }) {
  const [resolved, setResolved] = useState({});
  return (
    <ConflictRadar
      agents={agents}
      files={files}
      resolved={resolved}
      onResolve={(path, agentId) => setResolved((r) => ({ ...r, [path]: agentId }))}
      onMerge={() => mergeBranches(resolved)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行编辑、冲突与合并",
      description:
        "三个智能体各自在分支上写入，编辑条随时间出现并扫光；行号重叠即标为冲突并以横线连接冲突列；点击冲突行在下方以 radio group 比较一句话方案，选定后显示 Kept 徽章、落选方案淡化；全部冲突选定且智能体完成后 Merge 点亮，点击进入 Merged。",
      file: "conflict-radar/basic.tsx",
      Demo: ConflictRadarBasicDemo,
    },
  ],
  api: [
    {
      name: "agents",
      type: "RadarAgent[]",
      defaultValue: "—",
      description:
        "每个智能体一列：id、name、可选 model / branch / logo / status（running | done）。表头悬停或聚焦显示 KPI 卡：模型与分支、Files / Conflicts / Kept 计数。",
    },
    {
      name: "files",
      type: "RadarFile[]",
      defaultValue: "—",
      description:
        "每个文件一行；edits 为各智能体的编辑（agentId、闭区间 lines、可选 summary 与 active）。行号重叠即冲突，active 编辑条扫光且提示 Writing…。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"Parallel work"',
      description: "顶栏标题。",
    },
    {
      name: "resolved",
      type: "Record<string, string>",
      defaultValue: "—",
      description: "受控的每文件选定方案（path -> agentId）；缺省时组件内部记录选择。",
    },
    {
      name: "onResolve",
      type: "(path: string, agentId: string) => void",
      defaultValue: "—",
      description: "在方案 radio group 中选定某个智能体的方案时回调。",
    },
    {
      name: "onMerge",
      type: "() => void",
      defaultValue: "—",
      description:
        "点击 Merge 时回调；仅当全部冲突已选定且全部智能体 done 时按钮可点，点击后进入 Merged 禁用态。",
    },
  ],
  accessibility: [
    "网格是 role=table：智能体为 columnheader（可聚焦，读屏播报状态、模型、分支与计数），文件与编辑为 role=cell 并带 sr-only 文本说明谁改了多少行、与谁重叠。",
    "冲突与选定以文字命名（Conflict: / Kept: 前缀、提示中的 Conflict / Kept / Left out），不依赖颜色。",
    "冲突行是 aria-pressed 按钮，Enter / Space 或聚焦即把该文件带入下方比较区；方案为 role=radiogroup 的 radio 按钮。",
    "比较区是 aria-live=polite 的 live region，聚焦下一个冲突时播报其方案。",
    "Merge 禁用时以文案说明原因（N conflicts to settle / Waiting for N agents），不只靠禁用态。",
    "扫光与展开过渡遵循 prefers-reduced-motion；窄容器（<440px）隐藏目录与智能体名、列宽收敛，图例移到表格下方。",
  ],
};
