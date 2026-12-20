/**
 * 组件目录的搜索状态：聚焦核心基础、AI 与物理动效组件，示例只作为组件的实时预览。
 */
import { useMemo, useState } from "react";
import type { EntrySummary } from "@/registry/registry.types";

/** 名称、slug、说明或任意示例文案包含关键字即匹配，忽略大小写 */
export const useDirectoryFilter = <T extends EntrySummary>(entries: T[]) => {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const matches = useMemo(
    () => (needle ? entries.filter((entry) => entry.searchText.includes(needle)) : entries),
    [entries, needle],
  );
  return { query, setQuery, searching: needle.length > 0, matches };
};
