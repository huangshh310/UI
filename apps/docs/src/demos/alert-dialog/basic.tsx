"use client";

/**
 * 示例：AlertDialog 的破坏性确认决策。
 */
import { AlertDialog, Button } from "@matt-ui/ui";

export const AlertDialogBasic = () => (
  <AlertDialog
    trigger={<Button variant="destructive">删除项目</Button>}
    title="永久删除项目？"
    description="项目、部署记录和关联配置都会被删除，此操作无法撤销。"
    cancelText="保留项目"
    confirmText="永久删除"
    tone="destructive"
  />
);
