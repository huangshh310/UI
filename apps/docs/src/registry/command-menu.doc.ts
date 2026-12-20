import CommandMenuActionsDemo from "@/demos/command-menu/actions";
import CommandMenuBasicDemo from "@/demos/command-menu/basic";
import CommandMenuInlineClassicDemo from "@/demos/command-menu/inline-classic";
import CommandMenuInlineCleanDemo from "@/demos/command-menu/inline-clean";
import CommandMenuWorkspaceDemo from "@/demos/command-menu/workspace";
import type { ComponentDoc } from "./registry.types";

export const COMMAND_MENU_DOC: ComponentDoc = {
  slug: "command-menu",
  name: "Command Menu",
  description:
    "磨砂全局命令面板，支持模糊匹配高亮、分组命令、多键帽快捷键、底部键盘提示与多级子页面栈。",
  category: "overlays",
  registryName: "command-menu",
  dependencies: ["@ui-sdk/react@0.1.0-beta.13", "class-variance-authority", "lucide-react"],
  usage: `import { CommandMenu } from "@/components/ui/command-menu";

<CommandMenu groups={groups} size="md" onSelect={(id) => console.log(id)} />`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "分组检索与子页面栈",
      description: "支持关键词高亮匹配、多键帽快捷键，以及点击「切换主题配色」钻入二级菜单。",
      file: "command-menu/basic.tsx",
      Demo: CommandMenuBasicDemo,
    },
    {
      slug: "inline-clean",
      name: "Clean · 内嵌命令面板、快捷编号与助手兜底",
      description:
        '开启 inline、surface="clean"、quickShortcuts（⌘1–⌘5）与 assistantFallback，输入任意关键词始终保留智能助手兜底项，执行命令后在底部实时播报反馈。',
      file: "command-menu/inline-clean.tsx",
      Demo: CommandMenuInlineCleanDemo,
      directory: false,
    },
    {
      slug: "inline-classic",
      name: "Classic · 外层托盘嵌卡、立体键帽与宽行高",
      description:
        '使用 surface="classic" 呈现外层浅灰托盘包裹白底内卡的结构、26px 方形工具瓷砖、立体键帽与托盘底部状态栏。',
      file: "command-menu/inline-classic.tsx",
      Demo: CommandMenuInlineClassicDemo,
      directory: false,
    },
    {
      slug: "actions",
      name: "工程指令与快捷分组",
      description: "按构建分发与质量门禁分组展示带图标、说明与快捷键键帽的可检索命令。",
      file: "command-menu/actions.tsx",
      Demo: CommandMenuActionsDemo,
      directory: false,
    },
    {
      slug: "workspace",
      name: "宽幅工作区命令面板",
      description: '采用 size="lg" 规格展示带副标题、徽章与成员指派子页面的多级命令流。',
      file: "command-menu/workspace.tsx",
      Demo: CommandMenuWorkspaceDemo,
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
      name: "inline / surface / assistantFallback",
      type: 'boolean / "default" | "clean" | "classic" / boolean | CommandMenuAssistantFallback',
      defaultValue: 'false / "default" / false',
      description:
        "切换内嵌卡片或模态弹窗形态、Clean/Classic 双表面样式，以及在输入非空关键词时注入 AI 助手兜底命令项。",
    },
    {
      name: "size / showFooter",
      type: '"sm" | "md" | "lg" / boolean',
      defaultValue: '"md" / true',
      description: "面板最大宽度预设与底部键盘导航提示栏开关",
    },
    {
      name: "enableGlobalShortcut / shortcutKey",
      type: "boolean / string",
      defaultValue: 'false / "k"',
      description: "是否监听全局 ⌘K / Ctrl+K 快捷键与自定义触发键",
    },
    {
      name: "onSelect",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "选中命令项回调",
    },
    {
      name: "emptyText",
      type: "string",
      defaultValue: '"没有匹配的命令"',
      description: "无匹配结果文案",
    },
  ],
  accessibility: ["由单一交互底座驱动，提供原生顶层对话框与标准 listbox 键盘导航。"],
};
