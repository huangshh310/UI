import type { ComponentDoc } from "./registry.types";

export const SELECTION_ACTIONS_DOC: ComponentDoc = {
  slug: "selection-actions",
  name: "SelectionActions",
  description:
    "划词选中文本的 AI 浮动微编辑条，集成自然语言改写输入、排版格式切换钮、语气/翻译下拉子菜单、一键复制与溢出更多菜单，支持浅浮条与曜石双表面。",
  category: "ai",
  registryName: "selection-actions",
  createdAt: "2026-11-24",
  usage: `import { SelectionActions } from "@/components/ui/selection-actions";

export function Example({ isRewriting, rewrite }: {
  isRewriting: boolean;
  rewrite: (req: { text: string; action?: string; instruction?: string }) => void;
}) {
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
      loading={isRewriting}
      onAction={(id, text) => rewrite({ action: id, text })}
      onSubmitInstruction={(cmd, text) => rewrite({ instruction: cmd, text })}
      onCopy={(text) => track("copy", text.length)}
      labels={{ toolbar: "选区 AI 操作" }}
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
        "可选紧凑格式切换按钮组（如加粗、斜体、行内代码），支持 iconOnly 与 active 切换态；需提供 onAction。",
    },
    {
      name: "actions",
      type: "SelectionActionItem[]",
      defaultValue: "—",
      description:
        "主快捷动作列表，由使用者提供；单一项传入 children 时渲染为可键盘导航的下拉子菜单；需提供 onAction。",
    },
    {
      name: "moreActions",
      type: "SelectionActionOption[]",
      defaultValue: "—",
      description: "溢出折叠菜单项，在末尾渲染为「更多」图标按钮；需提供 onAction。",
    },
    {
      name: "showInput",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示行内自然语言改写输入框；需同时提供 onSubmitInstruction。",
    },
    {
      name: "showCopy",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示内置一键复制按钮（写入剪贴板并回调 onCopy）。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: '"描述修改意图…"',
      description: "行内输入框占位提示，同时作为输入框的无障碍名称。",
    },
    {
      name: "instruction",
      type: "string",
      defaultValue: "—",
      description: "受控的行内指令输入值。",
    },
    {
      name: "defaultInstruction",
      type: "string",
      defaultValue: '""',
      description: "非受控的行内指令初始值。",
    },
    {
      name: "surface",
      type: '"card" | "obsidian"',
      defaultValue: '"card"',
      description: "浮条表面质感。",
    },
    {
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "处理中状态：输入与按钮禁用并显示旋转图标。",
    },
    {
      name: "labels",
      type: "Partial<SelectionActionsLabels>",
      defaultValue: "DEFAULT_SELECTION_ACTIONS_LABELS",
      description: "覆盖内部文案：toolbar、more、submit、copy、copied。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名。",
    },
    {
      name: "onAction",
      type: "(actionId: string, selectedText: string) => void",
      defaultValue: "—",
      description: "点击快捷指令、格式切换、子菜单或更多菜单项时回调；未提供时不渲染这些动作入口。",
    },
    {
      name: "onSubmitInstruction",
      type: "(instruction: string, selectedText: string) => void",
      defaultValue: "—",
      description: "提交自定义指令时回调；未提供时不渲染行内输入框。",
    },
    {
      name: "onInstructionChange",
      type: "(instruction: string) => void",
      defaultValue: "—",
      description: "行内指令输入值变化回调，提交后回报空字符串。",
    },
    {
      name: "onCopy",
      type: "(selectedText: string) => void",
      defaultValue: "—",
      description: "点击内置复制按钮后的回调（组件已写入剪贴板）。",
    },
  ],
  accessibility: [
    '容器采用 role="toolbar" 与可经 labels.toolbar 覆盖的 aria-label，格式切换按钮通过 aria-pressed 声明激活态，纯图标按钮保留完整 aria-label。',
    "未提供 onAction / onSubmitInstruction 时不渲染对应动作入口，避免无响应的按钮。",
    "下拉子菜单与溢出菜单基于 @base-ui/react Menu 驱动，支持方向键导航、Escape 关闭与焦点自动归还。",
  ],
};
