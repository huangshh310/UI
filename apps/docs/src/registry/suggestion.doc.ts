import type { ComponentDoc } from "./registry.types";

export const SUGGESTION_DOC: ComponentDoc = {
  slug: "suggestion",
  name: "Suggestion",
  description:
    "无外框 AI 追问胶囊条、空态场景灵感卡片网格与垂直追问列表。建议条目由使用者经 data 提供并可经 adapter 从自有接口转换，支持受控分类筛选、加载 / 空 / 错误状态、快捷键徽章与复合拼装。",
  category: "ai",
  registryName: "suggestion",
  createdAt: "2026-11-23",
  usage: `import { useState } from "react";
import { Suggestions, type SuggestionItem } from "@/components/ui/suggestion";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface TemplateResponse {
  templates: { template_id: string; title: string; body: string; topic: string }[];
}

const toSuggestions = (res: TemplateResponse): SuggestionItem[] =>
  res.templates.map((tpl) => ({
    id: tpl.template_id,
    label: tpl.title,
    prompt: tpl.body,
    category: tpl.topic,
  }));

export function PromptStarters({ response, isLoading, error, refetch, onPick }: {
  response?: TemplateResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onPick: (prompt: string) => void;
}) {
  const [category, setCategory] = useState<string | null>(null);
  return (
    <Suggestions
      variant="cards"
      data={response}
      adapter={toSuggestions}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      category={category}
      onCategoryChange={setCategory}
      onSelect={(prompt) => onPick(prompt)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "轻量追问胶囊条",
      description: "适合置于助手回复末尾或输入器上方，支持 default / ghost / signal 三种胶囊质感。",
      file: "suggestion/basic.tsx",
    },
    {
      slug: "cards",
      name: "空态分类灵感卡片组",
      description:
        "variant='cards' 提供带分类胶囊筛选的双栏场景启动卡；分类由 category / onCategoryChange 受控。",
      file: "suggestion/cards.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动建议区域的加载骨架、空态与带重试的错误态。",
      file: "suggestion/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 SuggestionItem[]；同时演示 labels 覆盖分类文案。",
      file: "suggestion/adapter.tsx",
      directory: false,
    },
    {
      slug: "list",
      name: "回答末尾垂直追问列表",
      description: "variant='list' 以 1px 发丝分割线呈现紧凑的上下文追问建议列表。",
      file: "suggestion/list.tsx",
      directory: false,
    },
    {
      slug: "smart-pick",
      name: "带置信度的推荐与采纳撤销",
      description:
        "候选按信号强度排序，采纳后卡片网格以行高过渡折叠为一行回执，撤销后重新展开可继续选择。",
      file: "suggestion/smart-pick.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "SuggestionItem[] | TSource",
      defaultValue: "—",
      description:
        "建议条目（label、prompt、description、category、badge、icon）；缺省且无 children 时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => SuggestionItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 SuggestionItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据或 children 为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<SuggestionsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖内部文案：allCategory、categoryGroup 与加载、空、错误、重试状态文案。",
    },
    {
      name: "variant",
      type: '"pills" | "cards" | "list"',
      defaultValue: '"pills"',
      description: "展示形态：追问胶囊条、灵感卡片网格或垂直追问列表。",
    },
    {
      name: "surface",
      type: '"default" | "ghost" | "glass"',
      defaultValue: '"default"',
      description: "容器与卡片表面质感。",
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"md"',
      description: "尺寸密度。",
    },
    {
      name: "columns",
      type: "1 | 2 | 3",
      defaultValue: "2",
      description: "cards 形态的桌面栅格列数。",
    },
    {
      name: "scrollable",
      type: "boolean",
      defaultValue: "false",
      description: "pills 形态是否启用单行横向滚动轨道。",
    },
    {
      name: "showCategoryFilter",
      type: "boolean",
      defaultValue: "true",
      description: "cards 形态在条目含两个以上分类时是否展示分类筛选行。",
    },
    {
      name: "category",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前分类，null 表示全部。",
    },
    {
      name: "defaultCategory",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始分类。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "复合拼装的 Suggestion 胶囊；提供时以胶囊条渲染并忽略 data。",
    },
    {
      name: "onSelect",
      type: "(prompt: string, item?: SuggestionItem) => void",
      defaultValue: "—",
      description: "点击任一胶囊、卡片或列表项时回调完整 prompt（缺省为 label）与原始条目。",
    },
    {
      name: "onCategoryChange",
      type: "(category: string | null) => void",
      defaultValue: "—",
      description: "切换分类筛选时触发，null 表示全部。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "suggestion (Suggestion)",
      type: "string",
      defaultValue: "—",
      description: "单条胶囊对应的提示词，点击时经 onSelect 回传。",
    },
    {
      name: "variant (Suggestion)",
      type: '"default" | "ghost" | "signal"',
      defaultValue: '"default"',
      description: "单条胶囊视觉风格。",
    },
    {
      name: "badge (Suggestion)",
      type: "string",
      defaultValue: "—",
      description: "单条胶囊尾部等宽徽章（如快捷键或推荐标识）。",
    },
    {
      name: "icon (Suggestion)",
      type: "ReactNode",
      defaultValue: "—",
      description: "单条胶囊前置微图标。",
    },
  ],
  accessibility: [
    "分类切换为 fieldset 并以读屏 legend（labels.categoryGroup）命名，按钮声明 aria-pressed；全部胶囊、卡片与列表行均为原生 button，支持 Tab 与 Enter/Space 触发。",
    "加载态在根节点标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报，可选重试按钮。",
    "所有交互面均使用统一单层清晰焦点环（focus-visible:ring-1 focus-visible:ring-inset），无双层边框冲突。",
  ],
};
