/**
 * 目录搜索状态：输入框即时响应，列表过滤结果经 useDeferredValue 解耦，避免大列表检索阻塞打字。
 */
import { useDeferredValue, useMemo, useState } from "react";
import type { EntrySummary } from "@/registry/registry.types";

export const useDirectoryFilter = <T extends EntrySummary>(entries: T[]) => {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const needle = deferredQuery.trim().toLowerCase();
  const matches = useMemo(
    () => (needle ? entries.filter((entry) => entry.searchText.includes(needle)) : entries),
    [entries, needle],
  );
  return { query, setQuery, searching: needle.length > 0, matches };
};
