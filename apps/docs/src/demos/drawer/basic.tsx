/**
 * 示例：Drawer 的基本用法。
 */
import { Button, Drawer } from "@matt-ui/ui";

export const DrawerBasic = () => (
  <Drawer
    trigger={<Button>打开筛选</Button>}
    title="筛选结果"
    description="调整当前列表的显示条件"
    footer={<Button size="sm">应用筛选</Button>}
  >
    <p>状态、 owner 与时间范围筛选内容。</p>
  </Drawer>
);
