/**
 * 示例：Toolbar 的基本用法。
 */
import { Toolbar } from "@matt-ui/ui";

export const ToolbarBasic = () => (
  <Toolbar
    groups={[
      [
        { id: "undo", label: "撤销" },
        { id: "redo", label: "重做" },
      ],
      [
        { id: "bold", label: "加粗" },
        { id: "italic", label: "斜体" },
      ],
    ]}
  />
);
