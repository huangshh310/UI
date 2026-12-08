/** matt-cascader 的行数据层：扁平行读取、层级过滤、祖先链解析，全部是不依赖元素的纯函数。 */

export interface CascaderRow {
  element: HTMLElement;
  value: string;
  label: string;
  parent: string | null;
  disabled: boolean;
  branch: boolean;
}

export const CASCADER_ROOT = "";

/** 读取 listbox 内的全部行；分支行是任何其他行的 parent 指针目标 */
export const readCascaderRows = (listbox: HTMLElement | undefined): CascaderRow[] => {
  const elements = [...(listbox?.querySelectorAll("matt-cascader-option") ?? [])].filter(
    (element): element is HTMLElement => element instanceof HTMLElement,
  );
  const parents = new Set(
    elements.map((element) => element.getAttribute("parent")).filter((value) => value != null),
  );
  return elements.map((element) => {
    const value = element.getAttribute("value") ?? "";
    return {
      element,
      value,
      label: element.getAttribute("label") ?? element.textContent?.trim() ?? value,
      parent: element.getAttribute("parent"),
      disabled: element.hasAttribute("disabled"),
      branch: parents.has(value),
    };
  });
};

/** 当前层级行：parent 指针等于路径末端（根层为空串） */
export const cascaderLevelRows = (rows: CascaderRow[], levelKey: string): CascaderRow[] =>
  rows.filter((row) => (row.parent ?? CASCADER_ROOT) === levelKey);

/** level 范围搜索：仅按 label 过滤给定行集 */
export const filterCascaderRows = (rows: CascaderRow[], query: string): CascaderRow[] => {
  if (!query) return rows;
  return rows.filter((row) => row.label.toLocaleLowerCase().includes(query));
};

/** value 的祖先链（根在前、自身在后）；环或数据缺失时截断，不抛错 */
export const cascaderChain = (rows: CascaderRow[], value: string): CascaderRow[] => {
  const chain: CascaderRow[] = [];
  const seen = new Set<string>();
  let cursor: string | null = value;
  while (cursor && !seen.has(cursor)) {
    seen.add(cursor);
    const row = rows.find((entry) => entry.value === cursor);
    if (!row) break;
    chain.unshift(row);
    cursor = row.parent;
  }
  return chain;
};
