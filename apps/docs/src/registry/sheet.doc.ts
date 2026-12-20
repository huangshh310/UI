import type { ComponentDoc } from "./registry.types";

export const SHEET_DOC: ComponentDoc = {
  slug: "sheet",
  name: "Sheet",
  description:
    "默认四周圆角且与视口保留间距的磨砂悬浮抽屉，支持四方向滑入、吸顶页头/吸底页脚、图标徽章与贴边模式切换。",
  category: "overlays",
  registryName: "sheet",
  usage: `import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";

export function NodeSheet() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      side="right"
      badge="LIVE"
      trigger={<button>详情</button>}
      title="节点配置"
      labels={{ close: "关闭节点配置" }}
    >
      抽屉内容
    </Sheet>
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "右侧悬浮圆角抽屉",
      description: "默认启用四周 16px 圆角、磨砂背景与视口留白间距，页头与底部操作栏保持固定。",
      file: "sheet/basic.tsx",
    },
    {
      slug: "sides",
      name: "四方向悬浮弹出",
      description:
        "支持 right / left / top / bottom 四个方向平滑滑入，底部抽屉自带极简拖拽指示条。",
      file: "sheet/sides.tsx",
      directory: false,
    },
    {
      slug: "form",
      name: "成员权限表单编辑抽屉",
      description: "结合 SpringSelect 与 LockInput 构建复杂侧滑编辑工作流，底部吸底确认。",
      file: "sheet/form.tsx",
      directory: false,
    },
    {
      slug: "flush",
      name: "贴边模式（inset=false）",
      description: "需要传统紧贴屏幕边缘抽屉时，传入 inset={false} 即可切换。",
      file: "sheet/flush.tsx",
      directory: false,
    },
  ],
  api: [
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
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "打开状态变化回调。",
    },
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "触发打开的交互元素。",
    },
    {
      name: "side",
      type: '"right" | "left" | "top" | "bottom"',
      defaultValue: '"right"',
      description: "滑入方向。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg" | "xl"',
      defaultValue: '"md"',
      description: "抽屉宽度或最大高度预设。",
    },
    {
      name: "inset",
      type: "boolean",
      defaultValue: "true",
      description: "是否以悬浮留白圆角卡片展示，false 为贴边模式。",
    },
    {
      name: "backdrop",
      type: '"blur" | "dim" | "transparent"',
      defaultValue: '"blur"',
      description: "背景遮罩风格。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "—（必填）",
      description: "抽屉标题，用于无障碍命名。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "副标题说明。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "—",
      description: "页头左侧图标徽章。",
    },
    {
      name: "badge",
      type: "string",
      defaultValue: "—",
      description: "标题旁状态胶囊标签。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "独立滚动的主体内容。",
    },
    {
      name: "footer",
      type: "ReactNode",
      defaultValue: "—",
      description: "吸底操作栏。",
    },
    {
      name: "showCloseButton",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示页头关闭按钮。",
    },
    {
      name: "labels",
      type: "Partial<SheetLabels>",
      defaultValue: '{ close: "关闭抽屉" }',
      description: "覆盖组件内部文案，如关闭按钮的无障碍名称。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "面板类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "面板内联样式。",
    },
  ],
  accessibility: [
    "打开时锁定背景滚动并捕获焦点，Escape 关闭后焦点返回触发按钮。",
    "关闭按钮默认无障碍名称为「关闭抽屉」，可经 labels.close 按语言覆盖。",
  ],
};
