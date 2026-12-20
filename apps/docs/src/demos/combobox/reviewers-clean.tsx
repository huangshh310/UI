"use client";

import { Combobox, type ComboboxOption } from "@matt-ui/ui";

const REVIEWER_OPTIONS: ComboboxOption[] = [
  {
    value: "maya",
    label: "Maya Chen",
    hint: "产品设计师",
    group: "设计",
    avatar: true,
    keywords: ["design", "product"],
  },
  {
    value: "jonas",
    label: "Jonas Weber",
    hint: "设计负责人",
    group: "设计",
    avatar: true,
    keywords: ["design", "lead"],
  },
  {
    value: "priya",
    label: "Priya Raman",
    hint: "品牌设计师",
    group: "设计",
    avatar: true,
    keywords: ["brand"],
  },
  {
    value: "sara",
    label: "Sara Okafor",
    hint: "首席工程师",
    group: "工程",
    avatar: true,
    keywords: ["staff", "eng"],
  },
  {
    value: "leo",
    label: "Leo Martins",
    hint: "前端工程",
    group: "工程",
    avatar: true,
    keywords: ["frontend"],
  },
  {
    value: "nina",
    label: "Nina Petrova",
    hint: "后端工程",
    group: "工程",
    avatar: true,
    keywords: ["backend"],
  },
  {
    value: "tom",
    label: "Tom Becker",
    hint: "iOS 工程",
    group: "工程",
    avatar: true,
    keywords: ["ios", "mobile"],
  },
  {
    value: "elif",
    label: "Elif Yilmaz",
    hint: "产品经理",
    group: "产品",
    avatar: true,
    keywords: ["pm"],
  },
  {
    value: "daniel",
    label: "Daniel Kim",
    hint: "数据分析",
    group: "产品",
    avatar: true,
    keywords: ["data"],
  },
  {
    value: "claire",
    label: "Claire Wu",
    hint: "项目统筹",
    group: "产品",
    avatar: true,
    keywords: ["ops"],
  },
];

export default function ComboboxReviewersCleanDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <Combobox
        className="max-w-[26.5rem]"
        creatable
        createLabel={(q) => `邀请 “${q}”`}
        defaultValue={["jonas", "maya"]}
        emptyText="未找到匹配的评审人"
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
