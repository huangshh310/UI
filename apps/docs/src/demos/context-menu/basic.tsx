/**
 * 示例：ContextMenu 的基本用法。
 */
import { ContextMenu } from "@matt-ui/ui";
import { BASIC_CONTEXT_ITEMS } from "./data";

const ContextMenuBasic = () => (
  <ContextMenu items={BASIC_CONTEXT_ITEMS}>
    <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
      右键打开文件操作
    </div>
  </ContextMenu>
);

export default ContextMenuBasic;
