/**
 * ButtonGroup 的文档数据：示例清单、API 表格、可访问性说明。
 */
import ButtonGroupBasicDemo from "@/demos/button-group/basic";
import ButtonGroupWithInputDemo from "@/demos/button-group/with-input";
import ButtonGroupVerticalDemo from "@/demos/button-group/vertical";
import type { ComponentDoc } from "./registry.types";

export const BUTTON_GROUP_DOC: ComponentDoc = {
  slug: "button-group",
  name: "Button Group",
  description:
    "拼接一组共享接缝的按钮与输入件：相邻边框合并、内侧圆角剥离，视觉上是同一块连续控件，支持横向/纵向、哑色文本格与细分隔线。",
  category: "forms",
  registryName: "button-group",
  dependencies: ["class-variance-authority", "@base-ui/react"],
  usage: `import { Button, ButtonGroup } from "@/components/ui/button-group";

export function Demo() {
  return (
    <ButtonGroup aria-label="文本格式">
      <Button variant="outline">加粗</Button>
      <Button variant="outline">斜体</Button>
    </ButtonGroup>
  );
}`,
  createdAt: "2026-12-08",
  specimens: [
    {
      slug: "basic",
      name: "基本用法",
      description: "三个图标按钮共享接缝：边框合并、内侧圆角剥离。",
      file: "button-group/basic.tsx",
      Demo: ButtonGroupBasicDemo,
    },
    {
      slug: "with-input",
      name: "文本格与输入",
      description: "https 前缀、域名输入与注册按钮拼接成一整块表单条。",
      file: "button-group/with-input.tsx",
      Demo: ButtonGroupWithInputDemo,
    },
    {
      slug: "vertical",
      name: "纵向拼接",
      description: "文件操作堆叠成纵向组，ButtonGroupSeparator 在分组之间画细分隔线。",
      file: "button-group/vertical.tsx",
      Demo: ButtonGroupVerticalDemo,
    },
  ],
  api: [
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      defaultValue: '"horizontal"',
      description: "拼接方向；决定剥除的圆角与边框方位",
    },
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
      description: "自定义组宽与对齐；w-full 时输入类子件可用 flex-1 拉伸",
    },
  ],
  accessibility: [
    "根节点输出 role=group；组内控件没有公共名称时必须通过 aria-label 或 aria-labelledby 命名分组。",
    "拼接只影响视觉：每个按钮/输入仍是独立可聚焦控件，焦点环在焦点子件上抬升 z-index 保持完整。",
  ],
};
