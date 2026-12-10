import ResizablePanelsBasicDemo from "@/demos/resizable-panels/basic";
import ResizablePanelsNestedDemo from "@/demos/resizable-panels/nested";
import ResizablePanelsSizeTrackingDemo from "@/demos/resizable-panels/size-tracking";
import ResizablePanelsThreePaneDemo from "@/demos/resizable-panels/three-pane";
import ResizablePanelsVerticalDemo from "@/demos/resizable-panels/vertical";
import type { ComponentDoc } from "./registry.types";

export const RESIZABLE_PANELS_DOC: ComponentDoc = {
  slug: "resizable-panels",
  name: "Resizable Panels",
  description:
    "可拖拽分栏面板，支持水平/垂直方向、card / flush 容器、pill / line / dots 三种手柄风格与键盘方向键调节。",
  category: "navigation",
  registryName: "resizable-panels",
  dependencies: ["@ui-sdk/react@0.1.0-beta.13", "class-variance-authority", "lucide-react"],
  usage: `import { ResizablePanels } from "@/components/ui/resizable-panels";

<ResizablePanels handleStyle="line" panels={[{ id: "a", defaultSize: 35, content: "左" }, { id: "b", defaultSize: 65, content: "右" }]} />`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "左右可调工作区",
      description: "细边线分隔条带居中微握柄，拖拽与方向键均可平滑调整分栏占比。",
      file: "resizable-panels/basic.tsx",
      Demo: ResizablePanelsBasicDemo,
    },
    {
      slug: "vertical",
      name: "上下分栏与极简发丝分隔线",
      description: '使用 orientation="vertical" 与 handleStyle="line" 呈现 IDE 编辑器 + 终端布局。',
      file: "resizable-panels/vertical.tsx",
      Demo: ResizablePanelsVerticalDemo,
      directory: false,
    },
    {
      slug: "three-pane",
      name: "三栏工作区布局",
      description: "组合资源大纲、画布预览与 Token 检查器三栏面板，均设最小占比约束。",
      file: "resizable-panels/three-pane.tsx",
      Demo: ResizablePanelsThreePaneDemo,
      directory: false,
    },
    {
      slug: "nested",
      name: "嵌套双向分栏工作区",
      description: "外层左右分栏，右列内部继续上下拆分为编辑器与实时预览。",
      file: "resizable-panels/nested.tsx",
      Demo: ResizablePanelsNestedDemo,
      directory: false,
    },
    {
      slug: "size-tracking",
      name: "实时尺寸回读",
      description: "onLayoutChange 将拖拽中的实时百分比读入状态，面板内同步呈现占比。",
      file: "resizable-panels/size-tracking.tsx",
      Demo: ResizablePanelsSizeTrackingDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "panels",
      type: "ResizablePanelItem[]",
      defaultValue: "必填",
      description: "面板配置（占比与上下限）",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "排列方向",
    },
    {
      name: "variant / handleStyle",
      type: '"card" | "flush" / "pill" | "line" | "dots"',
      defaultValue: '"card" / "pill"',
      description: "容器边框形态与分隔手柄风格",
    },
    { name: "step", type: "number", defaultValue: "5", description: "键盘方向键单次调整百分比" },
    {
      name: "onLayoutChange",
      type: "(layout: number[]) => void",
      defaultValue: "—",
      description: "拖拽或键盘调整后回传各面板实时占比",
    },
  ],
  accessibility: ['分隔手柄具有 role="separator" 与 aria-valuenow，聚焦后可直接用方向键微调比例。'],
};
