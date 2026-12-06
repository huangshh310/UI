/**
 * AlertDialog 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { AlertDialogBasic } from "@/demos/alert-dialog/basic";
import type { ComponentDoc } from "./registry.types";

export const ALERT_DIALOG_DOC: ComponentDoc = {
  slug: "alert-dialog",
  name: "AlertDialog",
  description: "用于破坏性操作或重要决策的确认对话框，要求用户明确选择确认或取消。",
  category: "overlays",
  registryName: "alert-dialog",
  dependencies: ["@base-ui/react", "class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { AlertDialog } from "@/components/ui/alert-dialog";

export function Demo() {
  return <AlertDialog trigger={<button>删除</button>} title="永久删除？" confirmText="删除" />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "alert-dialog-basic",
      name: "破坏性确认",
      description: "展示破坏性色调、取消与确认动作。",
      file: "alert-dialog/basic.tsx",
      Demo: AlertDialogBasic,
    },
  ],
  api: [
    {
      name: "title / description",
      type: "string / ReactNode",
      defaultValue: "—",
      description: "决策标题与后果说明。",
    },
    {
      name: "cancelText / confirmText",
      type: "string",
      defaultValue: "取消 / 确认",
      description: "两个动作按钮的文案。",
    },
    {
      name: "onCancel / onConfirm",
      type: "() => void",
      defaultValue: "—",
      description: "取消或确认后的回调。",
    },
    {
      name: "tone",
      type: '"default" | "destructive"',
      defaultValue: '"default"',
      description: "视觉语义色调。",
    },
  ],
  accessibility: [
    "使用 alertdialog 语义强调这是需要立即决策的对话框。",
    "确认与取消都是真实按钮，Escape 与焦点管理由统一交互底座提供。",
  ],
};
