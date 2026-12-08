/**
 * Cascader 行内文本：查询命中高亮与深度搜索的路径标注。
 */
import type { CascaderRuntime } from "./cascader-runtime.js";
import type { CascaderNode } from "./cascader.types.js";

/** 高亮行文本中与查询词匹配的子串 */
export const CascaderHighlight = ({ text, query }: { text: string; query: string }) => {
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const index = text.toLocaleLowerCase().indexOf(needle.toLocaleLowerCase());
  if (index === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-signal/15 px-0.5 font-medium text-foreground dark:bg-signal/25 dark:text-info">
        {text.slice(index, index + needle.length)}
      </mark>
      {text.slice(index + needle.length)}
    </>
  );
};

/** 深度搜索命中行的路径标注：用祖先链区分同名叶子 */
export const CascaderRowPath = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => {
  const chain: CascaderNode<T>[] = [];
  const seen = new Set<string>([node.value]);
  let cursor = runtime.index.parentOf.get(node.value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    const parent = runtime.index.byValue.get(cursor);
    if (!parent) break;
    chain.unshift(parent);
    cursor = runtime.index.parentOf.get(cursor) ?? null;
  }
  if (chain.length === 0) return null;
  return (
    <span
      data-slot="cascader-item-path"
      className="w-full truncate text-start text-xs text-muted-foreground"
    >
      {chain.map((entry) => entry.label).join(` ${runtime.labels.pathSeparator} `)}
    </span>
  );
};
