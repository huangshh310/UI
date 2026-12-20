"use client";

/**
 * 示例：受控 Dialog，由外部状态决定打开与关闭，并覆盖关闭按钮的无障碍名称。
 */
import { Button, Dialog } from "@matt-ui/ui";
import { useState } from "react";

export default function DialogControlledDemo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("");

  return (
    <div className="flex flex-col items-center gap-2">
      <Button variant="outline" onClick={() => setOpen(true)}>
        重命名项目
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="重命名项目"
        description="新的名称会同步到所有成员的侧边栏。"
        labels={{ close: "取消重命名" }}
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setSaved("已提交重命名请求");
                setOpen(false);
              }}
            >
              确认
            </Button>
          </>
        }
      >
        <p className="m-0 text-sm text-muted-foreground">
          提交逻辑由使用者实现，组件只负责展示与开关。
        </p>
      </Dialog>
      <output className="min-h-4 text-xs text-muted-foreground">{saved}</output>
    </div>
  );
}
