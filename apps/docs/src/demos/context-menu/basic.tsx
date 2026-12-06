/**
 * 示例：ContextMenu 的基本用法。
 */
import { ContextMenu } from "@matt-ui/ui";

export const ContextMenuBasic = () => (
  <ContextMenu
    items={[
      { id: "rename", label: "重命名" },
      { id: "copy", label: "复制路径" },
    ]}
  >
    <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
      右键打开文件操作
    </div>
  </ContextMenu>
);
