import type { ComponentDoc } from "./registry.types";

export const RESIZABLE_PANELS_DOC: ComponentDoc = {
  slug: "resizable-panels",
  name: "Resizable Panels",
  description:
    "可拖拽分栏面板，支持水平/垂直方向、受控与非受控布局、card / flush 容器、pill / line / dots 三种手柄风格与键盘方向键调节。",
  category: "navigation",
  registryName: "resizable-panels",
  usage: `import { ResizablePanels } from "@/components/ui/resizable-panels";
import { useState } from "react";

export function Workspace() {
  // 受控布局：外部状态持有各面板百分比，可随时重置或持久化
  const [layout, setLayout] = useState([35, 65]);
  return (
    <ResizablePanels
      handleStyle="line"
      layout={layout}
      onLayoutChange={setLayout}
      onLayoutCommit={(next) => saveLayout(next)}
      panels={[
        { id: "nav", minSize: 20, content: "左" },
        { id: "canvas", minSize: 30, content: "右" },
      ]}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "左右可调工作区",
      description: "细边线分隔条带居中微握柄，拖拽与方向键均可平滑调整分栏占比。",
      file: "resizable-panels/basic.tsx",
    },
    {
      slug: "vertical",
      name: "上下分栏与极简发丝分隔线",
      description: '使用 orientation="vertical" 与 handleStyle="line" 呈现 IDE 编辑器 + 终端布局。',
      file: "resizable-panels/vertical.tsx",
      directory: false,
    },
    {
      slug: "three-pane",
      name: "三栏工作区布局",
      description: "组合资源大纲、画布预览与 Token 检查器三栏面板，均设最小占比约束。",
      file: "resizable-panels/three-pane.tsx",
      directory: false,
    },
    {
      slug: "nested",
      name: "嵌套双向分栏工作区",
      description: "外层左右分栏，右列内部继续上下拆分为编辑器与实时预览。",
      file: "resizable-panels/nested.tsx",
      directory: false,
    },
    {
      slug: "size-tracking",
      name: "受控布局与重置",
      description:
        "layout + onLayoutChange 受控：拖拽中的实时百分比读入状态并在面板内呈现，外部按钮一键重置布局。",
      file: "resizable-panels/size-tracking.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "panels",
      type: "ResizablePanelItem[]",
      defaultValue: "必填",
      description: "面板配置：id、内容、defaultSize 与 minSize / maxSize 约束",
    },
    {
      name: "layout",
      type: "number[]",
      defaultValue: "—",
      description: "受控布局：各面板百分比，顺序与 panels 一致",
    },
    {
      name: "defaultLayout",
      type: "number[]",
      defaultValue: "各面板 defaultSize",
      description: "非受控的初始布局",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "排列方向",
    },
    {
      name: "variant",
      type: '"card" | "flush"',
      defaultValue: '"card"',
      description: "容器形态：发丝卡片或无边框全幅",
    },
    {
      name: "handleStyle",
      type: '"pill" | "line" | "dots"',
      defaultValue: '"pill"',
      description: "分隔手柄风格",
    },
    { name: "step", type: "number", defaultValue: "5", description: "键盘方向键单次调整百分比" },
    {
      name: "labels",
      type: "Partial<ResizablePanelsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖手柄无障碍名称 handle(index)",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式" },
    {
      name: "onLayoutChange",
      type: "(layout: number[]) => void",
      defaultValue: "—",
      description: "拖拽或键盘调整中回传各面板实时占比；受控时据此更新 layout",
    },
    {
      name: "onLayoutCommit",
      type: "(layout: number[]) => void",
      defaultValue: "—",
      description: "一次调整结束（松开指针或按键）后回传最终布局，适合持久化",
    },
  ],
  accessibility: [
    '分隔手柄具有 role="separator" 与 aria-valuenow，聚焦后可直接用方向键微调比例。',
    "手柄无障碍名称默认「调整面板比例」，可经 labels.handle 按序号覆盖。",
  ],
};
