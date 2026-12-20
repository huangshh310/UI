"use client";

/**
 * 示例：Popover 的锚定信息弹层。
 */
import { Button, Popover } from "@matt-ui/ui";

const PopoverBasic = () => (
  <Popover
    trigger={<Button variant="outline">查看部署详情</Button>}
    label="部署详情"
    description="最近一次部署由 main 分支触发。"
  >
    <div className="flex flex-col gap-1 text-xs text-muted-foreground">
      <span>环境：production</span>
      <span>耗时：42 秒</span>
      <span>状态：已完成</span>
    </div>
  </Popover>
);

export default PopoverBasic;
