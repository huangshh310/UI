"use client";

/**
 * 示例：Drawer 的受控用法，底部操作由使用者处理后再关闭抽屉。
 */
import { Button, Drawer } from "@matt-ui/ui";
import { useState } from "react";

const DrawerBasic = () => {
  const [open, setOpen] = useState(false);
  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>打开筛选</Button>}
      title="筛选结果"
      description="调整当前列表的显示条件"
      footer={
        <Button size="sm" onClick={() => setOpen(false)}>
          应用筛选
        </Button>
      }
    >
      <p>状态、 owner 与时间范围筛选内容。</p>
    </Drawer>
  );
};

export default DrawerBasic;
