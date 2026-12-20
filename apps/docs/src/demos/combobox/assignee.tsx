"use client";

/**
 * 示例：成员指派可搜索下拉，带在线状态圆点与角色标注。
 */
import { Combobox } from "@matt-ui/ui";
import { UserCheck } from "lucide-react";
import { useState } from "react";
import { MEMBERS } from "./data";

export default function ComboboxAssigneeDemo() {
  const [assignee, setAssignee] = useState<string | null>("lin");

  return (
    <div className="w-full max-w-80">
      <Combobox
        labels={{ empty: "未找到对应成员" }}
        label="指派负责人"
        placeholder="输入姓名搜索成员…"
        prefix={<UserCheck className="size-3.5" />}
        variant="elevated"
        options={MEMBERS}
        value={assignee}
        onValueChange={setAssignee}
        className="max-w-none"
      />
    </div>
  );
}
