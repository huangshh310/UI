/**
 * 示例：Toolbar 的基本用法，命令点击经 onItemClick 回调给使用者处理。
 */
import { Toolbar } from "@matt-ui/ui";
import { useState } from "react";

const ToolbarBasic = () => {
  const [last, setLast] = useState("—");

  return (
    <div className="flex flex-col items-start gap-2">
      <Toolbar
        aria-label="编辑命令"
        onItemClick={(item) => setLast(item.id)}
        groups={[
          [
            { id: "undo", label: "撤销" },
            { id: "redo", label: "重做", disabled: true },
          ],
          [
            { id: "bold", label: "加粗" },
            { id: "italic", label: "斜体" },
          ],
        ]}
      />
      <span className="text-xs text-muted-foreground">最近命令：{last}</span>
    </div>
  );
};

export default ToolbarBasic;
