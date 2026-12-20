/**
 * Menu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import MenuAccountHeaderDemo from "@/demos/menu/account-header";
import MenuBasicDemo from "@/demos/menu/basic";
import MenuRunsClassicDemo from "@/demos/menu/runs-classic";
import MenuRunsCleanDemo from "@/demos/menu/runs-clean";
import MenuSettingsDemo from "@/demos/menu/settings";
import type { ComponentDoc } from "./registry.types";

export const MENU_DOC: ComponentDoc = {
  slug: "menu",
  name: "Menu",
  description:
    "由按钮触发的动作与下拉菜单，支持 Clean / Classic 双表面、标题与自定义头部、富内容双行项、子菜单、复选/单选与快捷键提示。",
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
      surface="clean"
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
      slug: "runs-clean",
      name: "Clean · 运行记录下拉菜单与级联子菜单",
      description:
        'surface="clean" 风格：顶部排序单选菜单与行内 ⋯ 操作菜单，包含右对齐对勾、keepOpen 通知开关、移动到子菜单与危险操作红底高亮。',
      file: "menu/runs-clean.tsx",
      Demo: MenuRunsCleanDemo,
      directory: false,
    },
    {
      slug: "runs-classic",
      name: "Classic · 高层次双阴影与宽行高下拉菜单",
      description:
        'surface="classic" 风格：14px 圆角、双层阴影与 34px 舒适行高，适配后台管理与密集列表操作。',
      file: "menu/runs-classic.tsx",
      Demo: MenuRunsClassicDemo,
      directory: false,
    },
    {
      slug: "account-header",
      name: "自定义头部与双行富内容菜单",
      description: "使用 header 展示账号概览，条目携带 description 副文案与主题单选子菜单。",
      file: "menu/account-header.tsx",
      Demo: MenuAccountHeaderDemo,
      directory: false,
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
      name: "surface",
      type: '"default" | "clean" | "classic"',
      defaultValue: '"default"',
      description: "视觉表面；clean 与 classic 将复选/单选对勾置于右侧以保留行首图标",
    },
    {
      name: "title / header / empty",
      type: "ReactNode / ReactNode / ReactNode",
      defaultValue: "—",
      description: "菜单顶部标题、自定义头部插槽与空列表占位内容",
    },
    {
      name: "type",
      type: '"action" | "checkbox" | "separator" | "group" | "radio-group" | "submenu"',
      defaultValue: '"action"',
      description: "项类型判别字段；携带 children 的项自动渲染为子菜单",
    },
    {
      name: "description / icon / shortcut / destructive / disabled",
      type: "ReactNode / ReactNode / string / boolean / boolean",
      defaultValue: "—",
      description: "双行副文案、行首图标槽、快捷键提示、危险红态与禁用态",
    },
    {
      name: "keepOpen / closeOnClick",
      type: "boolean / boolean",
      defaultValue: "checkbox 默认保持展开 / radio 默认 false",
      description: "控制复选项、动作项与单选组点击后是否关闭菜单",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open) => void",
      defaultValue: "—",
      description: "菜单开合的受控或非受控状态",
    },
    {
      name: "side / align / sideOffset / alignOffset",
      type: '"top" | "right" | "bottom" | "left" / "start" | "center" | "end" / number / number',
      defaultValue: '"bottom" / "start" / 6 / 0',
      description: "弹层相对触发器的方位、对齐与像素偏移",
    },
  ],
  accessibility: [
    "菜单使用 menu/menuitem 语义，方向键漫游、Home/End 跳转、字符键快速定位。",
    "复选/单选项暴露 menuitemcheckbox/menuitemradio 角色与 aria-checked 状态。",
    "子菜单通过 aria-haspopup 与 aria-expanded 传达可展开状态，右方向键进入、左方向键返回。",
    "弹层进出动效遵循 motion-reduce 降级。",
  ],
};
