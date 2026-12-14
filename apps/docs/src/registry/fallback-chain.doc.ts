import { FallbackChainBasic } from "@/demos/fallback-chain/basic";
import type { ComponentDoc } from "./registry.types";
export const FALLBACK_CHAIN_DOC: ComponentDoc = {
  slug: "fallback-chain",
  name: "Fallback Chain",
  category: "ai",
  registryName: "fallback-chain",
  createdAt: "2026-12-14",
  description: "按顺序展示各模型的响应、失败原因、耗时与费用，全部失败时支持重新请求。",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage:
    'import { FallbackChain } from "@/components/ui/fallback-chain";\n\nexport function Route() {\n  return <FallbackChain title="摘要" attempts={[\n    { id:"a", model:"Primary", status:"failed", duration:5000, reason:"超时" },\n    { id:"b", model:"Backup", status:"answered", duration:1800, note:"412 tokens" }\n  ]} />;\n}',
  specimens: [
    {
      slug: "basic",
      name: "工单摘要跨模型重试",
      description: "按顺序展示各模型的响应、失败原因、耗时与费用，全部失败时支持重新请求。",
      file: "fallback-chain/basic.tsx",
      Demo: FallbackChainBasic,
    },
  ],
  api: [
    {
      name: "attempts",
      type: "FallbackAttempt[]",
      defaultValue: "必填",
      description: "有序模型列表，支持 waiting、trying、failed、answered、skipped 五种状态。",
    },
    {
      name: "title / route",
      type: "string",
      defaultValue: "Request / -",
      description: "请求标题和路由。",
    },
    {
      name: "request / response",
      type: "ChainEnd",
      defaultValue: "-",
      description: "端点名称、标识、预览文本和详情。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "实时时钟",
      description: "受控毫秒时间戳，与尝试的 startedAt 使用相同基准。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "-",
      description: "所有尝试失败时重新发送。",
    },
  ],
  accessibility: ["按 Tab 依次查看请求、模型与响应，结果摘要实时播报。"],
};
