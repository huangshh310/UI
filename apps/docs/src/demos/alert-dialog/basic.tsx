"use client";

/**
 * 示例：AlertDialog 的破坏性确认决策，受控 open 配合异步确认。
 */
import { AlertDialog, Button } from "@matt-ui/ui";
import { useState } from "react";

const AlertDialogBasic = () => {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);

  // 示例中用定时器模拟删除接口；真实场景在这里调用你的业务服务
  const handleConfirm = () => {
    setDeleting(true);
    window.setTimeout(() => {
      setDeleting(false);
      setDeleted(true);
      setOpen(false);
    }, 800);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog
        open={open || deleting}
        onOpenChange={setOpen}
        trigger={<Button variant="destructive">删除项目</Button>}
        title="永久删除项目？"
        description="项目、部署记录和关联配置都会被删除，此操作无法撤销。"
        labels={{ cancel: "保留项目", confirm: "永久删除" }}
        confirmLoading={deleting}
        onConfirm={handleConfirm}
        tone="destructive"
      />
      {deleted && <p className="m-0 text-sm text-muted-foreground">项目已删除。</p>}
    </div>
  );
};

export default AlertDialogBasic;
