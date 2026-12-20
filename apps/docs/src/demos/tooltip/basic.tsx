/**
 * 示例：Tooltip 的非受控与受控用法。
 */
import { Button, Tooltip } from "@matt-ui/ui";
import { useState } from "react";

const TooltipBasic = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tooltip trigger={<Button variant="outline">保存</Button>} content="保存当前文档（⌘S）" />
      <Tooltip
        open={open}
        onOpenChange={setOpen}
        side="bottom"
        trigger={<Button variant="outline">分享</Button>}
        content="复制分享链接"
      />
      <span className="text-xs text-muted-foreground">分享提示：{open ? "显示中" : "已隐藏"}</span>
    </div>
  );
};

export default TooltipBasic;
