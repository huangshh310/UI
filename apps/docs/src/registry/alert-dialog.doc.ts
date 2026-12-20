/**
 * AlertDialog 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const ALERT_DIALOG_DOC: ComponentDoc = {
  slug: "alert-dialog",
  name: "AlertDialog",
  description: "用于破坏性操作或重要决策的确认对话框，要求用户明确选择确认或取消。",
  category: "overlays",
  registryName: "alert-dialog",
  usage: `import { useState } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";

export function DeleteProject({ remove }: { remove: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => !deleting && setOpen(next)}
      trigger={<button>删除</button>}
      title="永久删除？"
      labels={{ confirm: "删除", cancel: "保留" }}
      tone="destructive"
      confirmLoading={deleting}
      onConfirm={async () => {
        setDeleting(true);
        await remove();
        setDeleting(false);
        setOpen(false);
      }}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "alert-dialog-basic",
      name: "破坏性确认",
      description: "受控 open 配合异步确认：confirmLoading 期间保持弹层打开，完成后由使用者关闭。",
      file: "alert-dialog/basic.tsx",
    },
  ],
  api: [
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "必填",
      description: "决策标题，也是 alertdialog 的可访问名称。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "—",
      description: "后果说明。",
    },
    {
      name: "trigger",
      type: "ReactElement",
      defaultValue: "—",
      description: "触发元素，直接渲染为触发器。",
    },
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
      description: "非受控的初始打开状态。",
    },
    {
      name: "labels",
      type: "Partial<AlertDialogLabels>",
      defaultValue: '{ cancel: "取消", confirm: "确认" }',
      description: "覆盖取消与确认按钮文字。",
    },
    {
      name: "confirmLoading",
      type: "boolean",
      defaultValue: "false",
      description: "确认执行中：禁用两个动作按钮，配合受控 open 保持弹层打开。",
    },
    {
      name: "tone",
      type: '"default" | "destructive"',
      defaultValue: '"default"',
      description: "视觉语义色调。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "弹层面板类名。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "打开状态变化回调。",
    },
    {
      name: "onConfirm",
      type: "() => void",
      defaultValue: "—",
      description: "点击确认按钮回调。",
    },
    {
      name: "onCancel",
      type: "() => void",
      defaultValue: "—",
      description: "点击取消按钮回调。",
    },
  ],
  accessibility: [
    "使用 alertdialog 语义强调这是需要立即决策的对话框。",
    "确认与取消都是真实按钮，Escape 与焦点管理由统一交互底座提供。",
    "确认执行中确认按钮标记 aria-busy 并禁用，防止重复提交。",
  ],
};
