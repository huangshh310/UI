/**
 * Kbd 的文档数据：示例清单、API 表格、可访问性说明。
 */
import KbdBasicDemo from "@/demos/kbd/basic";
import KbdIconsDemo from "@/demos/kbd/icons";
import KbdInContextDemo from "@/demos/kbd/in-context";
import type { ComponentDoc } from "./registry.types";

export const KBD_DOC: ComponentDoc = {
  slug: "kbd",
  name: "Kbd",
  description:
    "键盘按键提示的键帽芯片：语义 kbd 元素承载按键名，键帽质感由底部厚度边线与顶部高光叠出，KbdGroup 把组合快捷键排成一组。",
  category: "display",
  registryName: "kbd",
  dependencies: ["class-variance-authority", "@base-ui/react"],
  usage: `import { Kbd, KbdGroup } from "@/components/ui/kbd";

export function Demo() {
  return (
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "基本用法",
      description: "单个按键提示与组合键分组：读出来的顺序即按键顺序。",
      file: "kbd/basic.tsx",
      Demo: KbdBasicDemo,
    },
    {
      slug: "icons",
      name: "图标修饰键",
      description: "方向键与功能键用 svg 图标表达，图标键帽用 sr-only 文本提供按键名称。",
      file: "kbd/icons.tsx",
      Demo: KbdIconsDemo,
    },
    {
      slug: "in-context",
      name: "嵌入控件",
      description: "按钮操作后缀与输入框末尾的快捷键提示，与真实表单控件组合。",
      file: "kbd/in-context.tsx",
      Demo: KbdInContextDemo,
    },
  ],
  api: [
    {
      name: "render",
      type: "ReactElement",
      defaultValue: "—",
      description: "base-ui render 组合，把根节点渲染为其他元素",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "自定义键帽尺寸与配色；定位类可用于输入框内悬浮提示",
    },
  ],
  accessibility: [
    "Kbd 渲染语义 <kbd> 元素，辅助技术按文本内容读出按键名；纯图标键帽用图标 aria-hidden 加 sr-only 文本提供按键名称（aria-label 在 <kbd> 上不生效）。",
    "快捷键提示本身不绑定行为：所在控件需要通过 aria-keyshortcuts 声明实际生效的快捷键组合。",
  ],
};
