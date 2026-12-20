"use client";

/**
 * 示例：Autocomplete 主展示。输入自由文本，并从建议中选择一项回填。
 */
import { Autocomplete } from "@matt-ui/ui";
import { useState } from "react";

const SUGGESTIONS = [
  { value: "next", label: "Next.js", description: "React 全栈应用框架" },
  { value: "vite", label: "Vite", description: "轻量极速前端构建工具" },
  { value: "vitest", label: "Vitest", description: "面向 Vite 的测试运行器" },
  { value: "astro", label: "Astro", description: "内容站点与孤岛架构" },
  { value: "sveltekit", label: "SvelteKit", description: "Svelte 应用框架" },
];

const AutocompleteBasic = () => {
  const [query, setQuery] = useState("");

  return (
    <div className="flex w-full max-w-72 flex-col gap-2.5">
      <Autocomplete
        label="搜索技术"
        placeholder="输入技术名称…"
        labels={{ empty: "没有匹配建议" }}
        options={SUGGESTIONS}
        value={query}
        onValueChange={setQuery}
      />
      <p data-testid="autocomplete-value" className="m-0 font-mono text-xs text-muted-foreground">
        输入值：{query || "空"}
      </p>
    </div>
  );
};

export default AutocompleteBasic;
