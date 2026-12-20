"use client";

import { Combobox } from "@matt-ui/ui";
import { CLASSIC_REVIEWERS } from "./data";

export default function ComboboxReviewersClassicDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <Combobox
        labels={{ create: (q) => `邀请 “${q}”`, empty: "未找到匹配的评审人" }}
        className="max-w-[26.5rem]"
        creatable
        defaultValue={["maya", "sara"]}
        label="评审人（Classic）"
        multiple
        onCreate={(text) => ({
          value: `invite-${text.toLowerCase().replace(/\s+/g, "-")}`,
          label: text,
          hint: "外部协作者",
          avatar: true,
        })}
        options={CLASSIC_REVIEWERS}
        placeholder="搜索或邀请成员…"
        surface="classic"
      />
    </div>
  );
}
