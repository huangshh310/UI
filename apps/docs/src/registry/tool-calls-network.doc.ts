import { ToolCallsNetworkBasic } from "@/demos/tool-calls-network/basic";
import { ToolCallsNetworkClassic } from "@/demos/tool-calls-network/classic";
import type { ComponentDoc } from "./registry.types";

export const TOOL_CALLS_NETWORK_DOC: ComponentDoc = {
  slug: "tool-calls-network",
  name: "Tool Calls Network",
  category: "ai",
  registryName: "tool-calls-network",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "开发者工具风格的 LLM 与工具调用网络瀑布流检查器，支持按类型/错误/重试筛选、关键词搜索、列排序以及请求/响应/耗时/重试详情抽屉。",
  usage: `import { ToolCallsNetwork } from "@/components/ui/tool-calls-network";

export function Demo() {
  return (
    <ToolCallsNetwork
      calls={[
        { id: "c1", name: "claude-sonnet-4", kind: "llm", status: "done", agent: "planner", start: 0, end: 1200, tokensIn: 2400, tokensOut: 480 },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 筛选、排序与错误重试详情",
      description:
        "支持按全部/LLM/工具/错误/重试快速筛选，点击任意行展开请求、响应、分阶段耗时与重试记录。",
      file: "tool-calls-network/basic.tsx",
      Demo: ToolCallsNetworkBasic,
    },
    {
      slug: "classic",
      name: "Classic · 实时监控网络面板",
      description: "采用 Classic 样式展示进行中的工具调用与实时（Live）状态标识。",
      file: "tool-calls-network/classic.tsx",
      Demo: ToolCallsNetworkClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "calls / agents",
      type: "NetworkCall[] / NetworkAgent[]",
      defaultValue: "必填 / []",
      description: "调用瀑布流记录与参与智能体元数据。",
    },
    {
      name: "now / live",
      type: "number / boolean",
      defaultValue: "自动计算 / false",
      description: "当前时间基准（毫秒）与实时流标识。",
    },
    {
      name: "openId / defaultOpenId / onOpenChange",
      type: "string | null / (id) => void",
      defaultValue: "null",
      description: "详情抽屉当前展开的调用 ID。",
    },
    {
      name: "title / surface",
      type: "string / 'clean' | 'classic'",
      defaultValue: "undefined / 'clean'",
      description: "顶部标题与外观模式。",
    },
  ],
  accessibility: [
    "顶部类型筛选采用原生 fieldset/radio 组合，实时状态徽标使用 <output> 语义元素。",
    "详情载荷代码块声明 tabIndex={0} 支持键盘滚动查阅，所有操作按钮具备清晰焦点环。",
  ],
};
