/**
 * Menu 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const MENU_DOC: ComponentDoc = {
  slug: "menu",
  name: "Menu",
  description:
    "由按钮触发的动作与下拉菜单，支持 Clean / Classic 双表面、标题与自定义头部、富内容双行项、子菜单、复选/单选与快捷键提示。",
  category: "navigation",
  registryName: "menu",
  usage: `import { Menu } from "@/components/ui/menu";

export function Demo() {
  return (
    <Menu
      surface="clean"
      labels={{ trigger: "文件操作" }}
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
    },
    {
      slug: "runs-clean",
      name: "Clean · 运行记录下拉菜单与级联子菜单",
      description:
        'surface="clean" 风格：顶部排序单选菜单与行内 ⋯ 操作菜单，包含右对齐对勾、keepOpen 通知开关、移动到子菜单与危险操作红底高亮。',
      file: "menu/runs-clean.tsx",
      directory: false,
    },
    {
      slug: "runs-classic",
      name: "Classic · 高层次双阴影与宽行高下拉菜单",
      description:
        'surface="classic" 风格：14px 圆角、双层阴影与 34px 舒适行高，适配后台管理与密集列表操作。',
      file: "menu/runs-classic.tsx",
      directory: false,
    },
    {
      slug: "account-header",
      name: "自定义头部与双行富内容菜单",
      description: "使用 header 展示账号概览，条目携带 description 副文案与主题单选子菜单。",
      file: "menu/account-header.tsx",
      directory: false,
    },
    {
      slug: "settings",
      name: "设置型菜单",
      description: "受控复选开关、radio-group 主题单选、行首图标与导出子菜单。",
      file: "menu/settings.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "MenuItemNode[]",
      defaultValue: "必填",
      description: "菜单项树：动作、checkbox、radio-group、group、separator、submenu。",
    },
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "默认按钮",
      description: "自定义触发元素。",
    },
    {
      name: "labels",
      type: "Partial<MenuLabels>",
      defaultValue: '{ trigger: "打开菜单" }',
      description: "覆盖内部文案；trigger 为默认触发按钮文字。",
    },
    {
      name: "surface",
      type: '"default" | "clean" | "classic"',
      defaultValue: '"default"',
      description: "视觉表面；clean 与 classic 将复选/单选对勾置于右侧以保留行首图标。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "菜单顶部标题。",
    },
    {
      name: "header",
      type: "ReactNode",
      defaultValue: "—",
      description: "菜单顶部自定义头部插槽。",
    },
    {
      name: "empty",
      type: "ReactNode",
      defaultValue: "—",
      description: "菜单项为空时的占位内容。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控开合状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始开合状态。",
    },
    {
      name: "side",
      type: '"top" | "right" | "bottom" | "left"',
      defaultValue: '"bottom"',
      description: "弹层相对触发器的方位。",
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      defaultValue: '"start"',
      description: "弹层对齐方式。",
    },
    {
      name: "sideOffset",
      type: "number",
      defaultValue: "6",
      description: "弹层与触发器的像素间距。",
    },
    {
      name: "alignOffset",
      type: "number",
      defaultValue: "0",
      description: "弹层沿对齐轴的像素偏移。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用触发器。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "弹层追加类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "弹层内联样式。",
    },
    {
      name: "items[].type",
      type: '"action" | "checkbox" | "separator" | "group" | "radio-group" | "submenu"',
      defaultValue: '"action"',
      description: "项类型判别字段；携带 children 的项自动渲染为子菜单。",
    },
    {
      name: "items[].description",
      type: "ReactNode",
      defaultValue: "—",
      description: "双行富内容副文案。",
    },
    {
      name: "items[].icon",
      type: "ReactNode",
      defaultValue: "—",
      description: "行首图标槽。",
    },
    {
      name: "items[].shortcut",
      type: "string",
      defaultValue: "—",
      description: "纯展示的快捷键提示。",
    },
    {
      name: "items[].destructive",
      type: "boolean",
      defaultValue: "false",
      description: "危险操作红态。",
    },
    {
      name: "items[].disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用菜单项。",
    },
    {
      name: "items[].keepOpen",
      type: "boolean",
      defaultValue: "checkbox 为 true",
      description: "选择后是否保持菜单展开。",
    },
    {
      name: "items[].closeOnClick",
      type: "boolean",
      defaultValue: "false",
      description: "radio-group 选择后是否关闭菜单。",
    },
    {
      name: "items[].checked",
      type: "boolean",
      defaultValue: "—",
      description: "checkbox 项的受控勾选状态。",
    },
    {
      name: "items[].defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: "checkbox 项的非受控初始勾选状态。",
    },
    {
      name: "items[].value",
      type: "string",
      defaultValue: "—",
      description: "radio-group 的受控单选值。",
    },
    {
      name: "items[].defaultValue",
      type: "string",
      defaultValue: "—",
      description: "radio-group 的非受控初始单选值。",
    },
    {
      name: "items[].onSelect",
      type: "() => void",
      defaultValue: "—",
      description: "动作项被选择时触发。",
    },
    {
      name: "items[].onCheckedChange",
      type: "(checked: boolean) => void",
      defaultValue: "—",
      description: "checkbox 勾选变化时触发。",
    },
    {
      name: "items[].onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "radio-group 单选值变化时触发。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "菜单开合变化时触发。",
    },
  ],
  accessibility: [
    "菜单使用 menu/menuitem 语义，方向键漫游、Home/End 跳转、字符键快速定位。",
    "复选/单选项暴露 menuitemcheckbox/menuitemradio 角色与 aria-checked 状态。",
    "子菜单通过 aria-haspopup 与 aria-expanded 传达可展开状态，右方向键进入、左方向键返回。",
    "弹层进出动效遵循 motion-reduce 降级。",
    "默认触发按钮文字经 labels.trigger 本地化；自定义 trigger 需自带可访问名称。",
  ],
};
