import type { ComponentDoc } from "./registry.types";

export const COMMAND_MENU_DOC: ComponentDoc = {
  slug: "command-menu",
  name: "Command Menu",
  description:
    "磨砂全局命令面板，支持模糊匹配高亮、分组命令、多键帽快捷键、底部键盘提示、受控检索与多级子页面栈。",
  category: "overlays",
  registryName: "command-menu",
  usage: `import { CommandMenu, type CommandMenuGroup } from "@/components/ui/command-menu";

const groups: CommandMenuGroup[] = [
  {
    heading: "快速跳转",
    items: [
      { id: "docs", label: "查看文档", shortcut: "G D" },
      { id: "tokens", label: "设计 Token" },
    ],
  },
];

export function Palette() {
  return (
    <CommandMenu
      groups={groups}
      size="md"
      enableGlobalShortcut
      onSelect={(id, query) => runCommand(id, query)}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "分组检索与子页面栈",
      description: "支持关键词高亮匹配、多键帽快捷键，以及点击「切换主题配色」钻入二级菜单。",
      file: "command-menu/basic.tsx",
    },
    {
      slug: "inline-clean",
      name: "Clean · 内嵌命令面板、快捷编号与助手兜底",
      description:
        '开启 inline、surface="clean"、quickShortcuts（⌘1–⌘5）与 assistantFallback，输入任意关键词始终保留智能助手兜底项，执行命令后在底部实时播报反馈。',
      file: "command-menu/inline-clean.tsx",
      directory: false,
    },
    {
      slug: "inline-classic",
      name: "Classic · 外层托盘嵌卡、立体键帽与宽行高",
      description:
        '使用 surface="classic" 呈现外层浅灰托盘包裹白底内卡的结构、26px 方形工具瓷砖、立体键帽与托盘底部状态栏。',
      file: "command-menu/inline-classic.tsx",
      directory: false,
    },
    {
      slug: "actions",
      name: "工程指令与快捷分组",
      description: "按构建分发与质量门禁分组展示带图标、说明与快捷键键帽的可检索命令。",
      file: "command-menu/actions.tsx",
      directory: false,
    },
    {
      slug: "workspace",
      name: "宽幅工作区命令面板",
      description: '采用 size="lg" 规格展示带副标题、徽章与成员指派子页面的多级命令流。',
      file: "command-menu/workspace.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "groups",
      type: "CommandMenuGroup[]",
      defaultValue: "必填",
      description:
        "分组命令列表，分组支持 quickShortcuts（自动分配 ⌘1–⌘5），条目支持 hint、description、tile、badge、shortcut 与 subPage。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控打开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始打开状态。",
    },
    {
      name: "query",
      type: "string",
      defaultValue: "—",
      description: "受控搜索输入词。",
    },
    {
      name: "defaultQuery",
      type: "string",
      defaultValue: '""',
      description: "非受控初始搜索词。",
    },
    {
      name: "pages",
      type: "string[]",
      defaultValue: "—",
      description: "受控子页面栈。",
    },
    {
      name: "defaultPages",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控初始子页面栈。",
    },
    {
      name: "inline",
      type: "boolean",
      defaultValue: "false",
      description: "直接内嵌渲染命令面板，不包裹模态对话框与触发按钮。",
    },
    {
      name: "surface",
      type: '"default" | "clean" | "classic"',
      defaultValue: '"default"',
      description: "视觉表面样式：磨砂弹窗、极简单层卡或外层托盘嵌卡。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "面板最大宽度预设。",
    },
    {
      name: "showFooter",
      type: "boolean",
      defaultValue: "true",
      description: "是否在面板底部显示键盘操作提示栏。",
    },
    {
      name: "triggerLabel",
      type: "string | null",
      defaultValue: "labels.trigger",
      description: "触发按钮文案；传入 null 时不渲染触发按钮。",
    },
    {
      name: "enableGlobalShortcut",
      type: "boolean",
      defaultValue: "false",
      description: "是否监听全局 ⌘K / Ctrl+K 快捷键。",
    },
    {
      name: "shortcutKey",
      type: "string",
      defaultValue: '"k"',
      description: "全局快捷键字母。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.placeholder",
      description: "搜索输入框占位提示文本。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "labels.title",
      description: "命令面板与输入框的无障碍名称。",
    },
    {
      name: "emptyText",
      type: "string",
      defaultValue: "labels.empty",
      description: "无匹配结果时的提示文案。",
    },
    {
      name: "assistantFallback",
      type: "boolean | CommandMenuAssistantFallback",
      defaultValue: "false",
      description: "输入非空关键词时在顶部注入智能助手兜底命令项。",
    },
    {
      name: "labels",
      type: "Partial<CommandMenuLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖触发器、搜索框、页脚快捷键提示、返回按钮与助手兜底文案。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "弹窗打开或关闭时触发。",
    },
    {
      name: "onQueryChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索词变化时触发。",
    },
    {
      name: "onPagesChange",
      type: "(pages: string[]) => void",
      defaultValue: "—",
      description: "进入或返回子页面栈时触发。",
    },
    {
      name: "onSelect",
      type: "(id: string, query?: string) => void",
      defaultValue: "—",
      description: "选中叶子命令项或助手兜底项时触发。",
    },
  ],
  accessibility: ["由单一交互底座驱动，提供原生顶层对话框与标准 combobox / listbox 键盘导航。"],
};
