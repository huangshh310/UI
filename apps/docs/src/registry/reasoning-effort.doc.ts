import ReasoningEffortBasicDemo from "@/demos/reasoning-effort/basic";
import type { ComponentDoc } from "./registry.types";

export const REASONING_EFFORT_DOC: ComponentDoc = {
  slug: "reasoning-effort",
  name: "ReasoningEffort",
  description:
    "精密触感推理深度选择器，提供液态肩峰步进滑块（stepped）、滑动胶囊分段器（segmented）、输入栏下拉（popover）、单钮循环（icon）、思考预算卡（budget）与对比卡片（cards）六种形态。",
  category: "ai",
  registryName: "reasoning-effort",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  createdAt: "2026-12-02",
  usage: `import { ReasoningEffortPicker } from "@/components/ui/reasoning-effort";

export function Example() {
  return <ReasoningEffortPicker defaultValue="medium" variant="stepped" modelLabel="4.7" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "液态肩峰步进滑块与五形态预览",
      description:
        "默认展示液态磨砂肩峰步进滑块（悬停或拖拽时模型与档位从轨道顶部平滑隆起），并可一键切换滑动分段胶囊、输入栏下拉、单钮图标循环与思考预算卡。",
      file: "reasoning-effort/basic.tsx",
      Demo: ReasoningEffortBasicDemo,
    },
  ],
  api: [
    {
      name: "value / defaultValue",
      type: '"low" | "medium" | "high" | "max"',
      defaultValue: '"medium"',
      description: "受控或非受控当前推理深度档位。",
    },
    {
      name: "variant",
      type: '"stepped" | "segmented" | "popover" | "icon" | "budget" | "cards"',
      defaultValue: '"segmented"',
      description:
        "展示形态：stepped 液态肩峰步进滑块、segmented 滑动拇指胶囊、popover 输入栏下拉、icon 单钮循环、budget 思考预算遥测卡、cards 四档对比卡。",
    },
    {
      name: "modelLabel / budgetLabel",
      type: "string / string",
      defaultValue: '"4.7" / "思考预算"',
      description: "stepped 形态肩峰读数中的模型标识前缀，以及 budget 形态卡片标题。",
    },
    {
      name: "showMeta / disabled / options / onValueChange",
      type: "boolean / boolean / ReasoningEffortOption[] / (value) => void",
      defaultValue: "false / false / 默认 4 档（含 2K–64K 预算） / —",
      description: "紧凑形态耗时展示、禁用态、自定义档位元数据与变更回调。",
    },
  ],
  accessibility: [
    'stepped 与 budget 形态基于原生 <input type="range"> 完整支持键盘方向键、Home / End 与辅助技术读数。',
    "segmented / cards / icon 均采用原生 <fieldset> 与按钮语义；popover 形态基于 @base-ui/react Popover 提供焦点归位与 Escape 关闭。",
    "液态肩峰动画与过渡均响应 prefers-reduced-motion。",
  ],
};
