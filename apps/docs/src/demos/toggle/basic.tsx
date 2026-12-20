/**
 * 示例：Toggle 的受控与非受控用法。
 */
import { Toggle } from "@matt-ui/ui";
import { useState } from "react";

const ToggleBasic = () => {
  const [pinned, setPinned] = useState(true);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle pressed={pinned} onPressedChange={setPinned}>
        固定到侧栏
      </Toggle>
      <Toggle defaultPressed={false}>显示网格</Toggle>
      <span className="text-xs text-muted-foreground">{pinned ? "已固定" : "未固定"}</span>
    </div>
  );
};

export default ToggleBasic;
