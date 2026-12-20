"use client";

/**
 * 示例：Cascader 的异步层级加载与分页。getChildren 按层取数，加载更多翻页。
 */
import { Cascader, type CascaderLoadResult, type CascaderNode } from "@matt-ui/ui";
import { useState } from "react";

/** 模拟服务端：根层分页返回，成员层一次给全 */
const getChildren = async (
  node: CascaderNode | null,
  { cursor }: { signal: AbortSignal; cursor?: string },
): Promise<CascaderLoadResult> => {
  await new Promise((resolve) => setTimeout(resolve, 450));
  if (node == null) {
    const page = cursor === "page-2" ? 1 : 0;
    const names = [
      [
        { value: "members", label: "成员", hasChildren: true },
        { value: "teams", label: "团队", hasChildren: true },
      ],
      [
        { value: "settings", label: "设置", hasChildren: true },
        { value: "audit", label: "审计日志" },
      ],
    ][page]!;
    return {
      items: names,
      nextCursor: page === 0 ? "page-2" : undefined,
      hasMore: page === 0,
    };
  }
  if (node.value === "members") {
    return {
      items: [
        { value: "members.alice", label: "Alice" },
        { value: "members.bob", label: "Bob" },
      ],
      hasMore: false,
    };
  }
  return {
    items: [{ value: `${node.value}.empty`, label: "暂无内容" }],
    hasMore: false,
  };
};

const CascaderAsync = () => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-72 flex-col gap-2.5">
      <Cascader
        label="工作区资源"
        items={[]}
        getChildren={getChildren}
        value={value}
        onValueChange={(next) => setValue(next)}
      />
      <p data-testid="cascader-async-value" className="m-0 font-mono text-xs text-muted-foreground">
        已选值：{value ?? "未选择"}
      </p>
    </div>
  );
};

export default CascaderAsync;
