import type { ComponentDoc } from "./registry.types";

export const ALERT_DOC: ComponentDoc = {
  slug: "alert",
  name: "Alert",
  description:
    "语义状态提示组件，支持柔和底色、图标强调、实色高强调与通栏横幅四种形态，内置图标与可关闭交互。",
  category: "display",
  registryName: "alert",
  usage: `import { useState } from "react";
import { Alert } from "@/components/ui/alert";

export function MaintenanceNotice() {
  const [open, setOpen] = useState(true);
  return (
    <Alert
      variant="info"
      appearance="accent"
      title="校验已通过"
      description="全部测试均为绿色。"
      open={open}
      onOpenChange={setOpen}
      labels={{ dismiss: "关闭通知" }}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "信息与可关闭警告",
      description: "支持 neutral / info / success / warning / destructive 五种语义。",
      file: "alert/basic.tsx",
    },
    {
      slug: "actionable",
      name: "带即时操作按钮的升级横幅",
      description: "通过 action 插槽嵌入主按钮，点击后动态切换横幅语义与状态文案。",
      file: "alert/actionable.tsx",
      directory: false,
    },
    {
      slug: "dismissible",
      name: "可关闭维护通知横幅",
      description: "传入 onDismiss 自动启用右侧关闭按钮，支持用户手动收起系统公告。",
      file: "alert/dismissible.tsx",
      directory: false,
    },
    {
      slug: "appearances",
      name: "四种视觉呈现形态",
      description: "对比 accent 图标强调、soft 柔和底色、solid 实色与 banner 通栏公告样式。",
      file: "alert/appearances.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"neutral" | "info" | "success" | "warning" | "destructive"',
      defaultValue: '"info"',
      description: "语义级别",
    },
    {
      name: "appearance",
      type: '"soft" | "accent" | "solid" | "banner"',
      defaultValue: '"soft"',
      description: "视觉呈现形态（柔和底色 / 图标强调 / 实色 / 通栏横幅）",
    },
    { name: "title", type: "ReactNode", defaultValue: "必填", description: "标题内容" },
    { name: "description", type: "ReactNode", defaultValue: "—", description: "补充说明内容" },
    { name: "icon", type: "ReactNode", defaultValue: "—", description: "自定义左侧图标" },
    { name: "action", type: "ReactNode", defaultValue: "—", description: "右侧操作槽" },
    {
      name: "dismissible",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示关闭按钮（传入 onDismiss 或 onOpenChange 时默认自动开启）",
    },
    { name: "open", type: "boolean", defaultValue: "—", description: "受控显隐状态" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "true",
      description: "非受控的初始显隐状态",
    },
    {
      name: "labels",
      type: "Partial<AlertLabels>",
      defaultValue: '{ dismiss: "关闭提示" }',
      description: "覆盖关闭按钮的无障碍名称",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，其余原生 div 属性同样透传",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "点击关闭按钮时以 false 回调",
    },
    {
      name: "onDismiss",
      type: "() => void",
      defaultValue: "—",
      description: "点击关闭按钮时回调",
    },
  ],
  accessibility: [
    'warning 与 destructive 变体自动附带 role="alert"，辅助技术可即时播报重要告警。',
    "关闭按钮具备可本地化的无障碍名称（labels.dismiss）与键盘焦点环。",
  ],
};
