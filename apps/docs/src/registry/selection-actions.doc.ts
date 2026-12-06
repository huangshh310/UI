import SelectionActionsBasicDemo from "@/demos/selection-actions/basic";
import type { ComponentDoc } from "./registry.types";

export const SELECTION_ACTIONS_DOC: ComponentDoc = {
  slug: "selection-actions",
  name: "SelectionActions",
  description:
    "划词选中文本的 AI 浮动微编辑条，集成自然语言改写输入、排版格式切换钮、语气/翻译下拉子菜单、一键复制与溢出更多菜单，支持浅浮条与曜石双表面。",
  category: "ai",
  registryName: "selection-actions",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  createdAt: "2026-11-24",
  usage: `import { SelectionActions } from "@/components/ui/selection-actions";

export function Example() {
  return (
    <SelectionActions
      selectedText="待改写片段"
      showCopy
      actions={[
        { id: "improve", label: "润色" },
        {
          id: "tone",
          label: "语气",
          children: [
            { id: "tone:pro", label: "专业正式" },
            { id: "tone:friendly", label: "友好自然" },
          ],
        },
      ]}
      onAction={(id, text) => console.log(id, text)}
      onSubmitInstruction={(cmd, text) => console.log(cmd, text)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "文档划词微编辑浮条与全功能按钮组",
      description:
        "在编辑器草稿中体验实时加粗/斜体/代码切换、润色、语气与翻译下拉子菜单、一键复制、溢出更多动作及行内改写替换。",
      file: "selection-actions/basic.tsx",
      Demo: SelectionActionsBasicDemo,
    },
  ],
  api: [
    {
      name: "selectedText",
      type: "string",
      defaultValue: '""',
      description: "当前选中的文本片段，触发动作、复制或提交指令时原样回传。",
    },
    {
      name: "formatActions",
      type: "SelectionActionItem[]",
      defaultValue: "—",
      description:
        "可选紧凑格式切换按钮组（如加粗、斜体、行内代码），支持 iconOnly 与 active 切换态。",
    },
    {
      name: "actions",
      type: "SelectionActionItem[]",
      defaultValue: "解释 / 润色",
      description: "主快捷动作列表，单一项传入 children 时自动渲染为可键盘导航的下拉子菜单。",
    },
    {
      name: "moreActions",
      type: "SelectionActionOption[]",
      defaultValue: "—",
      description: "溢出折叠菜单项，在末尾渲染为「更多」图标按钮，避免主浮条过度拥挤。",
    },
    {
      name: "showInput / showCopy",
      type: "boolean / boolean",
      defaultValue: "true / false",
      description: "是否显示行内自然语言改写输入框与内置一键复制选中文本按钮。",
    },
    {
      name: "surface / placeholder / loading",
      type: '"card" | "obsidian" / string / boolean',
      defaultValue: '"card" / "描述修改意图…" / false',
      description: "浮条表面质感、输入框占位提示与处理中旋转加载态。",
    },
    {
      name: "onAction / onSubmitInstruction / onCopy",
      type: "(id, text) => void / (cmd, text) => void / (text) => void",
      defaultValue: "—",
      description: "点击快捷指令、格式切换、子菜单项、提交自定义指令或复制选区时的回调。",
    },
  ],
  accessibility: [
    '容器采用 role="toolbar" 与中文 aria-label，格式切换按钮通过 aria-pressed 声明激活态，纯图标按钮保留完整 aria-label。',
    "下拉子菜单与溢出菜单基于 @base-ui/react Menu 驱动，支持方向键导航、Escape 关闭与焦点自动归还。",
  ],
};
