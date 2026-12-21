/**
 * 「源码」页签的按需加载：首次需要时请求 /code/<slug>/<framework>，成功后缓存在组件状态中；
 * 失败后再次调用 load 即重试。
 */
import { useCallback, useRef, useState } from "react";

export interface LazySourceFile {
  name: string;
  code: string;
  html: string;
}

export interface LazySource {
  path: string;
  code: string;
  html: string;
  files?: LazySourceFile[];
}

export type LazySourceStatus = "idle" | "loading" | "ready" | "error";

export const useLazySource = (url: string) => {
  const [source, setSource] = useState<LazySource | null>(null);
  const [status, setStatus] = useState<LazySourceStatus>("idle");
  const requested = useRef(false);

  const load = useCallback(() => {
    if (requested.current) return;
    requested.current = true;
    setStatus("loading");
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`源码请求失败：${response.status}`);
        return response.json();
      })
      .then((next: LazySource) => {
        setSource(next);
        setStatus("ready");
      })
      .catch(() => {
        requested.current = false;
        setStatus("error");
      });
  }, [url]);

  return { source, status, load };
};
