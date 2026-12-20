import { TokenBudgetBasic } from "@/demos/token-budget/basic";
import { TokenBudgetClassic } from "@/demos/token-budget/classic";
import type { ComponentDoc } from "./registry.types";

export const TOKEN_BUDGET_DOC: ComponentDoc = {
  slug: "token-budget",
  name: "Token Budget",
  category: "ai",
  registryName: "token-budget",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "单次运行 Token 消耗与预算红线柱状监控卡片，支持按模型图例筛选高亮、标注超预算峰值并支持键盘左右方向键逐柱巡检。",
  usage: `import { TokenBudget } from "@/components/ui/token-budget";

export function Demo() {
  return (
    <TokenBudget
      limit={75000}
      models={[{ id: "sonnet", name: "Sonnet" }]}
      runs={[
        { id: "r1", tokens: 42000, model: "sonnet" },
        { id: "r2", tokens: 86000, model: "sonnet" },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 预算红线与超额高亮",
      description: "自动识别超出预算阈值的运行柱体，支持点击或方向键查看单次消耗并按模型图例过滤。",
      file: "token-budget/basic.tsx",
      Demo: TokenBudgetBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘式消耗概览",
      description: "采用 Classic 托盘外壳包裹柱状预算图，适合嵌入团队用量仪表盘。",
      file: "token-budget/classic.tsx",
      Demo: TokenBudgetClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "runs / limit",
      type: "readonly BudgetRun[] / number",
      defaultValue: "必填",
      description: "历次运行 Token 用量记录与预算红线阈值。",
    },
    {
      name: "models",
      type: "readonly BudgetModel[]",
      defaultValue: "必填",
      description: "模型列表及可选自定义语义色。",
    },
    {
      name: "title / actionLabel / onAction",
      type: "string / string / () => void",
      defaultValue: "undefined",
      description: "标题与右上角可选操作按钮。",
    },
    {
      name: "formatTokens / surface",
      type: "(n: number) => string / 'clean' | 'classic'",
      defaultValue: "默认格式化 / 'clean'",
      description: "Token 数值格式化函数与外观风格。",
    },
  ],
  accessibility: [
    "柱状条目实现漫游焦点（roving tabIndex），支持 ArrowLeft / ArrowRight / Home / End / Escape 键盘导航。",
    "超预算与均值等核心统计指标具备明确文字标签，避免纯颜色传达语义。",
  ],
};
