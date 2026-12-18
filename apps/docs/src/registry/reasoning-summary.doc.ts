import { ReasoningSummaryBasicDemo } from "@/demos/reasoning-summary/basic";
import { ReasoningSummaryClassicDemo } from "@/demos/reasoning-summary/classic";
import { ReasoningSummaryExtensionsDemo } from "@/demos/reasoning-summary/extensions";
import type { ComponentDoc } from "./registry.types";

export const REASONING_SUMMARY_DOC: ComponentDoc = {
  slug: "reasoning-summary",
  name: "Reasoning Summary",
  category: "ai",
  registryName: "reasoning-summary",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "AI 推理耗时与多模型协作摘要卡片：以按步分段彩条、双列阶段耗时、多模型推理强度手风琴与可折叠来源/步骤面板汇总一次回答的思考全貌；支持流式思考扫光、耗时/Tokens/费用视图切换、自定义阶段、步骤详情与置信度展开以及 Markdown 一键导出。",
  usage: `import { ReasoningSummary } from "@/components/ui/reasoning-summary";

export function Demo() {
  return (
    <ReasoningSummary
      steps={[
        { id: "s1", kind: "search", label: "检索限流文档", ms: 1800, model: "claude" },
        { id: "s2", kind: "code", label: "编写指数退避重试", ms: 1600, model: "gpt" },
      ]}
      models={[
        { id: "claude", name: "Claude Opus 5.5", effort: "medium", role: "资料检索", cost: 0.06 },
        { id: "gpt", name: "GPT-5.5", effort: "max", role: "编码求解", cost: 0.09 },
      ]}
      sources={[{ name: "GitHub", detail: "11 issues · 3 PRs", href: "https://github.com" }]}
      sourceCount={24}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与流式思考回放",
      description:
        "默认 Clean 视觉预设：支持点击阶段锁定高亮关联分段与模型、手风琴展开模型详情（迷你分段条、Token 与费用）、互斥展开引用来源与步骤清单，以及流式推理态回放。",
      file: "reasoning-summary/basic.tsx",
      Demo: ReasoningSummaryBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic 风格与运行中流式态",
      description:
        '使用 surface="classic" 胶囊进度条与圆角徽标，演示 running 态像素矩阵闪烁、进度段高光扫光与 estimate 灰色预估剩余轨道。',
      file: "reasoning-summary/classic.tsx",
      Demo: ReasoningSummaryClassicDemo,
      directory: false,
    },
    {
      slug: "extensions",
      name: "扩展模式：自定义阶段、多维指标与 Markdown 导出",
      description:
        "按需启用 showMetrics、metricModes（耗时/Tokens/费用）、copyable、模型缓存命中率、步骤置信度与可展开推理细节，以及自定义安全复核阶段。",
      file: "reasoning-summary/extensions.tsx",
      Demo: ReasoningSummaryExtensionsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "steps / running / estimate",
      type: "readonly ReasonStep[] / boolean / number",
      defaultValue: "steps 必填 / false / 无",
      description:
        "按顺序排列的推理步骤（id、kind、label、ms、running、model、detail、tokens、cost、confidence），running 态下按 estimate 绘制灰色预估剩余轨道并实时计时。",
    },
    {
      name: "models / sources / sourceCount",
      type: "readonly ReasonModel[] / readonly ReasonSource[] / number",
      defaultValue: "无",
      description:
        "参与模型列表（含 effort 强度、provider、input/output/cached tokens、cost 与 note）及引用来源列表（外链仅放行 http:/https:）。",
    },
    {
      name: "kinds / agent / defaultOpen / surface",
      type: 'Record<string, ReasonKindConfig> / { id, color? } / boolean / "clean" | "classic"',
      defaultValue: '内置 4 阶段 / 默认蓝 / false / "clean"',
      description: "自定义阶段名称/配色/图标、Agent 像素徽记标识、默认展开步骤及视觉预设。",
    },
    {
      name: "showMetrics / metricModes / copyable / onCopySummary",
      type: 'boolean / ("time"|"tokens"|"cost")[] / boolean / (md) => void',
      defaultValue: "false / 无 / false / 无",
      description: "顶部 Token/费用总览、耗时/Tokens/费用视图切换与一键复制 Markdown 推理摘要。",
    },
  ],
  accessibility: [
    '分段进度条声明 role="img" 并汇总各阶段耗时作为可访问名称；模型、来源与步骤触发按钮均维护 aria-expanded 与 aria-controls。',
    "阶段按钮组支持 ← / → / ↑ / ↓ / Home / End 网格键盘游走与锁定高亮；按 Esc 统一收起已展开面板与锁定状态。",
    '底部包含 aria-live="polite" 区域播报推理完成耗时与步骤数；全部流光与闪烁动效遵循 prefers-reduced-motion，触控设备自动扩大按钮热区。',
  ],
};
