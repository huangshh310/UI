import PromptLibraryBasicDemo from "@/demos/prompt-library/basic";
import PromptLibraryClassicDemo from "@/demos/prompt-library/classic";
import type { ComponentDoc } from "./registry.types";

export const PROMPT_LIBRARY_DOC: ComponentDoc = {
  slug: "prompt-library",
  name: "Prompt Library",
  description:
    "双栏提示词模板库，支持关键词检索、分类标签筛选、正文内联 {variable} 槽位实时填写、一键复制与回调填入。",
  category: "ai",
  registryName: "prompt-library",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { PromptLibrary } from "@/components/ui/prompt-library";

<PromptLibrary
  templates={templates}
  defaultValue="code-review"
  onUse={(prompt) => console.log(prompt)}
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 左侧检索目录与右侧内联变量编辑",
      description:
        'surface="clean" 风格：在模板正文内直接填写变量槽位，实时校验必填项并一键复制或填入当前会话。',
      file: "prompt-library/basic.tsx",
      Demo: PromptLibraryBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 柔和托盘与高亮变量输入胶囊",
      description:
        'surface="classic" 风格：外层托盘与内层编辑区双层质感，默认选中版本发布说明模板。',
      file: "prompt-library/classic.tsx",
      Demo: PromptLibraryClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "templates",
      type: "PromptTemplate[]",
      defaultValue: "必填",
      description: "模板数组，正文中的 {varName} 会自动解析为可编辑内联槽位。",
    },
    {
      name: "value / defaultValue / onSelect",
      type: "string / string / (id: string) => void",
      defaultValue: "首项",
      description: "受控或非受控当前选中模板 id。",
    },
    {
      name: "onUse / onCopy",
      type: "(prompt, template, values) => void / (prompt) => void",
      defaultValue: "—",
      description: "点击主行动按钮或复制按钮时回调已渲染的最终提示词。",
    },
    {
      name: "title / useLabel",
      type: "string / string",
      defaultValue: '"提示词库" / "使用模板"',
      description: "面板无障碍标题与主按钮文案。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "每个内联变量槽位均绑定语义化 aria-label，支持 Tab 顺次跳转填写。",
    "容器查询自动在窄屏将左右双栏折叠为上下堆叠布局，确保 320px 视口无溢出。",
  ],
};
