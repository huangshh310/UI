import type { ComponentDoc } from "./registry.types";

export const TOAST_DOC: ComponentDoc = {
  slug: "toast",
  name: "Toast",
  description:
    "磨砂悬浮堆叠通知系统：useToast 推送通知，内置柔光状态图标、悬停暂停与多方位停靠；动作按钮只在提供 onAction 时渲染，关闭按钮文案可经 labels 覆盖。",
  category: "overlays",
  registryName: "toast",
  usage: `import { ToastProvider, useToast } from "@/components/ui/toast";

function ArchiveButton({ onUndo }: { onUndo: () => void }) {
  const { toast } = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        toast({
          title: "已归档 3 项记录",
          tone: "success",
          actionLabel: "撤销",
          onAction: onUndo,
        })
      }
    >
      归档
    </button>
  );
}

export function App({ onUndo }: { onUndo: () => void }) {
  return (
    <ToastProvider placement="bottom-right" labels={{ close: "关闭通知" }}>
      <ArchiveButton onUndo={onUndo} />
    </ToastProvider>
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "多语义堆叠通知",
      description:
        "磨砂玻璃悬浮卡片，悬停自动暂停倒计时；撤销动作经 onAction 回调计数，支持手动关闭。",
      file: "toast/basic.tsx",
    },
    {
      slug: "tones",
      name: "多语义状态通知堆叠",
      description:
        "触发成功、信号、警告与错误四种语义 Toast；错误通知的重试动作经 onAction 推送新通知。",
      file: "toast/tones.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "可调用 useToast 的子树。",
    },
    {
      name: "placement",
      type: '"bottom-right" | "bottom-center" | "top-right" | "top-center"',
      defaultValue: '"bottom-right"',
      description: "通知停靠方位。",
    },
    { name: "timeout", type: "number", defaultValue: "4000", description: "默认自动关闭毫秒数。" },
    { name: "limit", type: "number", defaultValue: "4", description: "最大同时展示数量。" },
    {
      name: "labels",
      type: "Partial<ToastLabels>",
      defaultValue: '{ close: "关闭通知" }',
      description: "覆盖内部文案：close 为关闭按钮的无障碍名称。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "通知视口附加类名。" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "通知视口内联样式。" },
    {
      name: "toast",
      type: "(input: ToastInput) => string",
      defaultValue: "—",
      description: "useToast 返回的推送函数，返回通知 id。",
    },
    {
      name: "dismiss",
      type: "(id?: string) => void",
      defaultValue: "—",
      description: "useToast 返回的关闭函数；省略 id 时关闭全部。",
    },
    { name: "ToastInput.title", type: "string", defaultValue: "—", description: "通知标题。" },
    {
      name: "ToastInput.description",
      type: "string",
      defaultValue: "—",
      description: "辅助说明。",
    },
    {
      name: "ToastInput.tone",
      type: '"default" | "signal" | "success" | "warning" | "destructive"',
      defaultValue: '"default"',
      description: "单条通知语义色调与对应状态图标。",
    },
    {
      name: "ToastInput.icon",
      type: "ReactNode",
      defaultValue: "按 tone 取图标",
      description: "自定义左侧状态图标。",
    },
    {
      name: "ToastInput.actionLabel",
      type: "string",
      defaultValue: "—",
      description: "动作按钮文案；需与 onAction 同时提供才渲染。",
    },
    {
      name: "ToastInput.dismissible",
      type: "boolean",
      defaultValue: "true",
      description: "是否展示右侧关闭按钮。",
    },
    {
      name: "ToastInput.timeout",
      type: "number",
      defaultValue: "Provider 的 timeout",
      description: "单条通知的自动关闭毫秒数，0 为不自动关闭。",
    },
    {
      name: "ToastInput.onAction",
      type: "() => void",
      defaultValue: "—",
      description: "动作按钮点击回调；未提供时不渲染动作按钮。",
    },
  ],
  accessibility: [
    "内置 ARIA 实时播报区域，新通知被读屏自动播报。",
    "关闭按钮带有明确的无障碍名称，可经 labels.close 本地化；悬停与聚焦时暂停自动关闭。",
    "入场与离场动画遵循 prefers-reduced-motion。",
  ],
};
