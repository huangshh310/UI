/**
 * Menu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import MenuBasicDemo from "@/demos/menu/basic";
import MenuSettingsDemo from "@/demos/menu/settings";
import type { ComponentDoc } from "./registry.types";

export const MENU_DOC: ComponentDoc = {
  slug: "menu",
  name: "Menu",
  description:
    "由按钮触发的动作菜单，支持子菜单、复选/单选、分组、行首图标、快捷键提示与键盘漫游。",
  category: "navigation",
  registryName: "menu",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  usage: `import { Menu } from "@/components/ui/menu";

export function Demo() {
  return (
    <Menu
      triggerLabel="文件操作"
      items={[
        { id: "save", label: "保存", shortcut: "⌘S" },
        { type: "checkbox", id: "autosave", label: "自动保存", defaultChecked: true },
        { id: "share", label: "共享", children: [{ id: "link", label: "复制链接" }] },
      ]}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "basic",
      name: "动作菜单",
      description: "动作、快捷键、分组与分隔线，含破坏性命令。",
      file: "menu/basic.tsx",
      Demo: MenuBasicDemo,
    },
    {
      slug: "settings",
      name: "设置型菜单",
      description: "受控复选开关、radio-group 主题单选、行首图标与导出子菜单。",
      file: "menu/settings.tsx",
      Demo: MenuSettingsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "MenuItemNode[]",
      defaultValue: "必填",
      description: "菜单项树：动作、checkbox、radio-group、group、separator、submenu",
    },
    {
      name: "type",
      type: '"action" | "checkbox" | "separator" | "group" | "radio-group" | "submenu"',
      defaultValue: '"action"',
      description: "项类型判别字段；携带 children 的项自动渲染为子菜单",
    },
    {
      name: "checked / defaultChecked / onCheckedChange",
      type: "boolean / boolean / (checked) => void",
      defaultValue: "—",
      description: "checkbox 项的受控或非受控勾选状态（非受控状态跨开关保持）",
    },
    {
      name: "value / defaultValue / onValueChange",
      type: "string / string / (value) => void",
      defaultValue: "—",
      description: "radio-group 节点的组级单选值",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open) => void",
      defaultValue: "—",
      description: "菜单开合的受控或非受控状态",
    },
    {
      name: "side / align",
      type: '"top" | "right" | "bottom" | "left" / "start" | "center" | "end"',
      defaultValue: '"bottom" / "start"',
      description: "弹层相对触发器的方位与对齐",
    },
    {
      name: "icon / shortcut / destructive / disabled",
      type: "ReactNode / string / boolean / boolean",
      defaultValue: "—",
      description: "行首 16px 图标槽、纯展示快捷键提示、破坏性与禁用态",
    },
  ],
  accessibility: [
    "菜单使用 menu/menuitem 语义，方向键漫游、Home/End 跳转、字符键快速定位。",
    "复选/单选项暴露 menuitemcheckbox/menuitemradio 角色与 aria-checked 状态。",
    "子菜单通过 aria-haspopup 与 aria-expanded 传达可展开状态，右方向键进入、左方向键返回。",
    "弹层进出动效遵循 motion-reduce 降级。",
  ],
};
