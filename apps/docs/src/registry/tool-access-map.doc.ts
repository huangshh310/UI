import { ToolAccessMapBasic } from "@/demos/tool-access-map/basic";
import { ToolAccessMapClassic } from "@/demos/tool-access-map/classic";
import type { ComponentDoc } from "./registry.types";

export const TOOL_ACCESS_MAP_DOC: ComponentDoc = {
  slug: "tool-access-map",
  name: "Tool Access Map",
  category: "ai",
  registryName: "tool-access-map",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "多智能体与工具之间的权限映射及调用检查器，直观呈现每个代理已授权与未授权的工具集合，并支持查看入参/出参及参数重放。",
  usage: `import { ToolAccessMap } from "@/components/ui/tool-access-map";

export function Demo() {
  return (
    <ToolAccessMap
      tools={[{ id: "search", name: "search_docs" }]}
      agents={[{ id: "a1", name: "研究代理", status: "running", tools: [{ id: "search" }] }]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 代理授权矩阵与调用重放",
      description: "切换不同智能体查看其获授权的工具连线，点击已调用工具可检查详情并修改参数重放。",
      file: "tool-access-map/basic.tsx",
      Demo: ToolAccessMapBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘式授权面板",
      description: "Classic 外托盘样式下的工具授权与执行记录检查器。",
      file: "tool-access-map/classic.tsx",
      Demo: ToolAccessMapClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "agents / tools",
      type: "MapAgent[] / AccessTool[]",
      defaultValue: "必填",
      description: "智能体清单（含已授权工具与历史调用）与全局工具注册表。",
    },
    {
      name: "agent / defaultAgent / onAgentChange",
      type: "string / (id: string) => void",
      defaultValue: "首个代理",
      description: "受控或非受控当前聚焦的智能体 ID。",
    },
    {
      name: "onReplay",
      type: "(call, input, tool, agent) => void",
      defaultValue: "undefined",
      description: "点击重放调用按钮时的回调。",
    },
    {
      name: "title / surface",
      type: "string / 'clean' | 'classic'",
      defaultValue: "undefined / 'clean'",
      description: "标题与外观样式。",
    },
  ],
  accessibility: [
    "代理选择与工具条目均使用原生 button 并提供 aria-pressed 与焦点环。",
    "授权与未授权状态同时以明确文本徽标区分，符合深浅双主题对比度要求。",
  ],
};
