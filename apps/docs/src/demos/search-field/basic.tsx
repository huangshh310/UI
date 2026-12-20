"use client";

/**
 * 示例：SearchField 的搜索图标、清空按钮与受控输入。
 */
import { SearchField } from "@matt-ui/ui";
import { useState } from "react";

const SearchFieldBasic = () => {
  const [query, setQuery] = useState("button");
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SearchField
        label="组件关键词"
        value={query}
        onValueChange={setQuery}
        placeholder="搜索组件…"
      />
      <p className="m-0 text-xs text-muted-foreground">当前搜索词：{query || "空"}</p>
    </div>
  );
};

export default SearchFieldBasic;
