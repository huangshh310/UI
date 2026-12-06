/**
 * 组件目录的搜索状态：目录以组件为单位，示例只作为组件的实时预览。
 */
import { useMemo, useState } from "react";
import { COMPONENTS } from "@/registry/registry";
import type { ComponentDoc } from "@/registry/registry.types";

/** 组件是否匹配关键字：名称、说明或任意示例文案匹配即可，忽略大小写 */
const matchesQuery = (component: ComponentDoc, query: string) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const componentText = [component.name, component.description].join(" ").toLowerCase();
  if (componentText.includes(needle)) return true;
  return component.specimens.some((specimen) =>
    [specimen.name, specimen.description].join(" ").toLowerCase().includes(needle),
  );
};

export const useDirectoryFilter = () => {
  const [query, setQuery] = useState("");

  const components = useMemo(
    () => COMPONENTS.filter((component) => matchesQuery(component, query)),
    [query],
  );

  return { query, setQuery, components };
};
