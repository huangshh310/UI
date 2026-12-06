/**
 * 示例：Tooltip 的基本用法。
 */
import { Button, Tooltip } from "@matt-ui/ui";

export const TooltipBasic = () => (
  <Tooltip trigger={<Button variant="outline">保存</Button>} content="保存当前文档（⌘S）" />
);
