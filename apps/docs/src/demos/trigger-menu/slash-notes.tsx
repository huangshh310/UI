"use client";

/**
 * 示例：TriggerMenu 笔记写作场景，键入 / 呼出排版与 AI 辅助命令，键入 @ 引用参考资料。
 */
import { TriggerMenu } from "@matt-ui/ui";
import { useState } from "react";

export default function TriggerMenuSlashNotes() {
  const [value, setValue] = useState("周六京都漫步笔记：");

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <TriggerMenu
        value={value}
        onValueChange={setValue}
        placeholder="键入 / 呼出 AI 写作指令，或键入 @ 引用行程资料…"
        triggers={[
          {
            char: "/",
            items: [
              {
                value: "summarize",
                label: "提炼要点摘要",
                description: "将当前段落压缩为 3 条清单",
              },
              { value: "polish", label: "润色语气", description: "改写为更自然松弛的编辑口吻" },
              { value: "translate", label: "翻译为日文", description: "附带礼貌用语建议" },
            ],
          },
          {
            char: "@",
            items: [
              {
                value: "东山红叶路线.md",
                label: "东山红叶路线.md",
                description: "步行 3.2km 推荐",
              },
              { value: "咖啡馆收藏.csv", label: "咖啡馆收藏.csv", description: "12 家独立烘焙店" },
            ],
          },
        ]}
      />
      <p className="m-0 px-1 text-xs text-muted-foreground">
        试试在末尾输入 <code className="font-mono text-foreground">/</code> 或{" "}
        <code className="font-mono text-foreground">@</code> 体验光标锚定浮层。
      </p>
    </div>
  );
}
