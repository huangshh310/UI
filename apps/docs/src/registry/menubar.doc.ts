/**
 * Menubar 的文档数据：示例清单、API 表格、可访问性说明。
 */
import MenubarBasicDemo from "@/demos/menubar/basic";
import MenubarCheckboxRadioDemo from "@/demos/menubar/checkbox-radio";
import MenubarFormattingDemo from "@/demos/menubar/formatting";
import MenubarIconsDemo from "@/demos/menubar/icons";
import MenubarSubmenusDemo from "@/demos/menubar/submenus";
import type { ComponentDoc } from "./registry.types";

export const MENUBAR_DOC: ComponentDoc = {
  slug: "menubar",
  name: "Menubar",
  description:
    "横向组织多个动作菜单的应用菜单条，复用 Menu 渲染管线，支持子菜单、复选/单选、行首图标与跨菜单键盘漫游。",
  category: "navigation",
  registryName: "menubar",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  usage: `import { Menubar } from "@/components/ui/menubar";

export function Demo() {
  return (
    <Menubar
      menus={[
        {
          id: "file",
          label: "文件",
          items: [
            { id: "save", label: "保存", shortcut: "⌘S" },
            { type: "checkbox", id: "autosave", label: "自动保存", defaultChecked: true },
          ],
        },
      ]}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "basic",
      name: "编辑器菜单条",
      description: "动作、快捷键、分组与分隔线，含禁用与破坏性命令。",
      file: "menubar/basic.tsx",
      Demo: MenubarBasicDemo,
    },
    {
      slug: "submenus",
      name: "侧滑子菜单",
      description: "通过 children 声明嵌套子菜单，触发器右端 chevron 指示可展开。",
      file: "menubar/submenus.tsx",
      Demo: MenubarSubmenusDemo,
      directory: false,
    },
    {
      slug: "checkbox-radio",
      name: "视图开关与主题单选",
      description: "受控复选开关与 radio-group 单选组，行首 16px 指示器对齐网格。",
      file: "menubar/checkbox-radio.tsx",
      Demo: MenubarCheckboxRadioDemo,
      directory: false,
    },
    {
      slug: "icons",
      name: "行首图标",
      description: "icon 字段在行首 16px 槽位渲染图标，搭配 destructive 命令。",
      file: "menubar/icons.tsx",
      Demo: MenubarIconsDemo,
      directory: false,
    },
    {
      slug: "formatting",
      name: "编辑器格式化与插入菜单",
      description: "文本标记复选开关、代码风格单选与媒体插入子菜单，贴近编辑器场景。",
      file: "menubar/formatting.tsx",
      Demo: MenubarFormattingDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "menus",
      type: "MenubarMenu[]",
      defaultValue: "必填",
      description: "顶层菜单数组，每项含 id、label 与 items（复用 Menu 的项模型）",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "菜单条排布方向",
    },
    {
      name: "items[].type",
      type: '"action" | "checkbox" | "separator" | "group" | "radio-group" | "submenu"',
      defaultValue: '"action"',
      description: "项类型；无 type 的 legacy 配置按动作项处理",
    },
    {
      name: "checked / defaultChecked / onCheckedChange",
      type: "boolean / boolean / (checked) => void",
      defaultValue: "—",
      description: "checkbox 项的受控或非受控勾选状态",
    },
    {
      name: "value / defaultValue / onValueChange",
      type: "string / string / (value) => void",
      defaultValue: "—",
      description: "radio-group 节点的组级单选值",
    },
    {
      name: "icon / shortcut / children",
      type: "ReactNode / string / MenuItemNode[]",
      defaultValue: "—",
      description: "行首图标、纯展示快捷键提示与子菜单嵌套（最多两层）",
    },
  ],
  accessibility: [
    "菜单条使用 menubar/menuitem 语义，顶层触发器单 Tab 停靠，方向键漫游。",
    "一个菜单打开后，左右方向键在相邻菜单间切换，悬停其他触发器亦跟随切换。",
    "复选/单选项暴露 menuitemcheckbox/menuitemradio 角色与 aria-checked 状态。",
    "子菜单通过 aria-haspopup 与 aria-expanded 传达可展开状态，右方向键进入、左方向键返回。",
  ],
};
