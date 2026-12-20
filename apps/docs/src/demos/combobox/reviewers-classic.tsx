"use client";

import { Combobox, type ComboboxOption } from "@matt-ui/ui";

const CLASSIC_REVIEWERS: ComboboxOption[] = [
  {
    value: "maya",
    label: "Maya Chen",
    hint: "产品设计师",
    group: "设计",
    avatar: "/demos/comments-panel/lena.jpg",
  },
  {
    value: "jonas",
    label: "Jonas Weber",
    hint: "设计负责人",
    group: "设计",
    avatar: "/demos/comments-panel/jonas.jpg",
  },
  { value: "priya", label: "Priya Raman", hint: "品牌设计师", group: "设计", avatar: true },
  {
    value: "sara",
    label: "Sara Okafor",
    hint: "首席工程师",
    group: "工程",
    avatar: "/demos/comments-panel/mara.jpg",
  },
  {
    value: "leo",
    label: "Leo Martins",
    hint: "前端工程",
    group: "工程",
    avatar: "/demos/comments-panel/noah.jpg",
  },
  {
    value: "nina",
    label: "Nina Petrova",
    hint: "后端工程",
    group: "工程",
    avatar: "/demos/comments-panel/sofia.jpg",
  },
  {
    value: "theo",
    label: "Theo Laurent",
    hint: "产品经理",
    group: "产品",
    avatar: "/demos/comments-panel/theo.jpg",
  },
];

export default function ComboboxReviewersClassicDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <Combobox
        className="max-w-[26.5rem]"
        creatable
        createLabel={(q) => `邀请 “${q}”`}
        defaultValue={["maya", "sara"]}
        emptyText="未找到匹配的评审人"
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
