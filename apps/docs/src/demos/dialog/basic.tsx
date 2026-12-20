"use client";

/**
 * 示例：Dialog 的触发、标题说明、正文与底部操作。
 */
import { Button, Dialog } from "@matt-ui/ui";

const DialogBasic = () => (
  <Dialog
    trigger={<Button variant="outline">打开工作区设置</Button>}
    title="工作区设置"
    description="这些设置会立即应用到当前工作区。"
    footer={<Button size="sm">保存设置</Button>}
  >
    <div className="flex flex-col gap-2 text-sm text-muted-foreground">
      <p>在这里放置表单、说明或一组设置项。对话框会锁定背景滚动并管理焦点。</p>
    </div>
  </Dialog>
);

export default DialogBasic;
