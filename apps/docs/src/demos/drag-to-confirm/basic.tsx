"use client";

/**
 * 示例：DragToConfirm。把滑块拖到尽头确认；也可以聚焦滑块后按 Enter。
 */
import { DragToConfirm } from "@matt-ui/motion";

export default function DragToConfirmBasic() {
  return (
    <DragToConfirm labels={{ slide: "滑动以删除项目", confirmed: "已删除" }} onConfirm={() => {}} />
  );
}
