/**
 * 命令面板检索索引的按需加载状态：成功后不再请求；失败后再次调用 load 即重试。
 */
import { useCallback, useRef, useState } from "react";
import type { CommandItem } from "./command-types";

export type CommandIndexStatus = "idle" | "loading" | "ready" | "error";

export const useCommandIndex = () => {
  const [items, setItems] = useState<CommandItem[]>([]);
  const [status, setStatus] = useState<CommandIndexStatus>("idle");
  const requested = useRef(false);

  const load = useCallback(() => {
    if (requested.current) return;
    requested.current = true;
    setStatus("loading");
    fetch("/search-index.json")
      .then((response) => {
        if (!response.ok) throw new Error(`检索索引请求失败：${response.status}`);
        return response.json();
      })
      .then((next: CommandItem[]) => {
        setItems(next);
        setStatus("ready");
      })
      .catch(() => {
        requested.current = false;
        setStatus("error");
      });
  }, []);

  return { items, status, load };
};
