import type { ComponentDoc } from "./registry.types";

export const PROMPT_LIBRARY_DOC: ComponentDoc = {
  slug: "prompt-library",
  name: "Prompt Library",
  description:
    "双栏提示词模板库，数据由使用者提供并支持 adapter 转换与加载 / 空 / 错误状态，内置关键词检索、正文行内 {variable} 槽位实时填写、Token 估算及复制、使用回调。",
  category: "ai",
  registryName: "prompt-library",
  usage: `import { PromptLibrary, type PromptLibraryData } from "@/components/ui/prompt-library";

interface PromptApiResponse {
  entries: { slug: string; name: string; group: string; text: string }[];
}

const toPromptData = (res: PromptApiResponse): PromptLibraryData =>
  res.entries.map((item) => ({
    id: item.slug,
    title: item.name,
    category: item.group,
    body: item.text,
  }));

export function TeamPrompts({ response, isLoading, error, refetch, insert }: {
  response?: PromptApiResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  insert: (prompt: string) => void;
}) {
  return (
    <PromptLibrary
      title="团队提示词"
      data={response}
      adapter={toPromptData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onCopy={(prompt) => console.log("copied", prompt)}
      onUse={(prompt) => insert(prompt)}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 左侧检索目录与右侧内联变量编辑",
      description:
        'surface="clean" 风格：在模板正文内直接填写变量槽位，实时校验必填项并触发复制或填入当前会话。',
      file: "prompt-library/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 展示加载骨架、空态与带重试的错误态，面板标题框架保持可见。",
      file: "prompt-library/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有模板仓库接口",
      description: "直接传入后端原始响应并经 adapter 转换，同时演示英文文案覆盖。",
      file: "prompt-library/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 柔和托盘与高亮变量输入胶囊",
      description:
        'surface="classic" 风格：外层托盘与内层编辑区双层质感，默认选中版本发布说明模板。',
      file: "prompt-library/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "PromptLibraryData | TSource",
      defaultValue: "—",
      description:
        "模板列表，正文中的 {varName} 自动解析为可编辑内联槽位；缺省或空列表时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => PromptLibraryData",
      defaultValue: "—",
      description: "把自有接口数据转换为 PromptLibraryData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否为空自动推导。",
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
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"提示词"',
      description: "面板标题与可访问名称。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控的当前选中模板 ID。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: "首项 ID",
      description: "非受控的初始选中模板 ID。",
    },
    {
      name: "query",
      type: "string",
      defaultValue: "—",
      description: "受控的搜索关键词。",
    },
    {
      name: "defaultQuery",
      type: "string",
      defaultValue: '""',
      description: "非受控的初始搜索关键词。",
    },
    {
      name: "formatValue",
      type: "(tokens: number) => string",
      defaultValue: "整数字符串",
      description: "覆盖 Token 估算值格式化规则。",
    },
    {
      name: "labels",
      type: "Partial<PromptLibraryLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖搜索占位、预览标题、按钮文案与加载/空/错误态文案。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "onValueChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换选中模板时触发。",
    },
    {
      name: "onQueryChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索关键词变化时触发。",
    },
    {
      name: "onCopy",
      type: "(prompt: string) => void",
      defaultValue: "—",
      description: "点击复制按钮时回调已组装的提示词；未提供时不渲染复制按钮。",
    },
    {
      name: "onUse",
      type: "(prompt: string, template: PromptTemplate, values: Record<string, string>) => void",
      defaultValue: "—",
      description: "所有变量填完后点击主行动按钮时触发；未提供时不渲染主行动按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "面板通过 aria-labelledby 关联标题，加载态标记 aria-busy，错误态以 role=alert 提示。",
    "每个内联变量槽位均绑定语义化 aria-label，支持 Tab 顺次跳转填写。",
    "容器查询自动在窄屏将左右双栏折叠为上下堆叠布局，确保 320px 视口无溢出；动效遵循 prefers-reduced-motion。",
  ],
};
