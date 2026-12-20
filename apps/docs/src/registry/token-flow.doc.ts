import { TokenFlowBasic } from "@/demos/token-flow/basic";
import { TokenFlowClassic } from "@/demos/token-flow/classic";
import type { ComponentDoc } from "./registry.types";

export const TOKEN_FLOW_DOC: ComponentDoc = {
  slug: "token-flow",
  name: "Token Flow",
  category: "ai",
  registryName: "token-flow",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "三列桑基流向图，以渐变贝塞尔彩带与流光动效串联上下文来源、路由模型与交付/重试/浪费结果，支持点击节点联动高亮上下游并在 Token 数量与费用口径之间即时切换。",
  usage: `import { TokenFlow } from "@/components/ui/token-flow";

export function Demo() {
  return (
    <TokenFlow
      sources={[{ id: "user", label: "用户输入", kind: "user" }]}
      models={[{ id: "m1", label: "Sonnet 4.5" }]}
      outcomes={[{ id: "ok", label: "有效交付", tone: "delivered" }]}
      links={[
        { from: "user", to: "m1", tokens: 12000, cost: 0.036 },
        { from: "m1", to: "ok", tokens: 12000, cost: 0.036 },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 来源 → 模型 → 产出桑基流向图",
      description: "展示实时流向、上期对比增幅与节点联动高亮，支持在 Tokens 与费用视图之间切换。",
      file: "token-flow/basic.tsx",
      Demo: TokenFlowBasic,
    },
    {
      slug: "classic",
      name: "Classic · 费用优先托盘视图",
      description: "默认按费用口径展示 Classic 外托盘样式的流向分解。",
      file: "token-flow/classic.tsx",
      Demo: TokenFlowClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "sources / models / outcomes",
      type: "TokenSource[] / TokenModel[] / TokenOutcome[]",
      defaultValue: "必填",
      description: "左/中/右三列节点定义。",
    },
    {
      name: "links",
      type: "readonly TokenLink[]",
      defaultValue: "必填",
      description: "节点间流向连线与对应的 tokens / cost 数值。",
    },
    {
      name: "unit / defaultUnit / onUnitChange",
      type: '"tokens" | "cost"',
      defaultValue: '"tokens"',
      description: "受控或非受控统计口径及切换回调。",
    },
    {
      name: "previous / streaming / surface",
      type: "object / boolean / 'clean' | 'classic'",
      defaultValue: "undefined / false / 'clean'",
      description: "上期对比基准、流式状态标识与外观风格。",
    },
  ],
  accessibility: [
    "口径切换采用原生 fieldset/radio 组合，所有节点按钮支持键盘焦点高亮完整上下游路径。",
    "窄屏下通过可键盘聚焦的横向滚动容器承载三列流向图，避免标签重叠。",
  ],
};
