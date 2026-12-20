"use client";

import { Combobox } from "@matt-ui/ui";
import { REVIEWER_OPTIONS } from "./data";

export default function ComboboxReviewersCleanDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <Combobox
        labels={{ create: (q) => `邀请 “${q}”`, empty: "未找到匹配的评审人" }}
        className="max-w-[26.5rem]"
        creatable
        defaultValue={["jonas", "maya"]}
        label="评审人（Clean）"
        maxVisibleTags={2}
        multiple
        onCreate={(text) => ({
          value: `invite-${text.toLowerCase().replace(/\s+/g, "-")}`,
          label: text,
          hint: "新邀请成员",
          avatar: true,
        })}
        options={REVIEWER_OPTIONS}
        placeholder="添加评审人…"
        surface="clean"
      />
    </div>
  );
}
