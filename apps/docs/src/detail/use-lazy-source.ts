/**
 * 「源码」与示例「代码」页签的按需加载与跨路由模块级缓存：
 * - 已加载过的组件源码或示例文件在切回时 0ms 同步命中；
 * - 同一页面多个 SpecimenBlock 共享单次 /code/<slug>/specimens 请求去重；
 * - 渲染期直接按当前 url 派生状态，无需副作用同步。
 */
import { useCallback, useState } from "react";

export interface LazySourceFile {
  name: string;
  code: string;
  html: string;
}

export interface LazySource {
  path: string;
  code?: string;
  html?: string;
  files?: LazySourceFile[];
}

export type LazySourceStatus = "idle" | "loading" | "ready" | "error";

export type SpecimensMap = Readonly<Record<string, LazySourceFile[]>>;

const sourceCache = new Map<string, LazySource>();
const sourceInflight = new Map<string, Promise<LazySource>>();

const specimensCache = new Map<string, SpecimensMap>();
const specimensInflight = new Map<string, Promise<SpecimensMap>>();

const fetchJsonOnce = <T>(
  url: string,
  cache: Map<string, T>,
  inflight: Map<string, Promise<T>>,
): Promise<T> => {
  const hit = cache.get(url);
  if (hit) return Promise.resolve(hit);
  const running = inflight.get(url);
  if (running) return running;

  const request = fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`源码请求失败：${response.status}`);
      return response.json() as Promise<T>;
    })
    .then((data) => {
      cache.set(url, data);
      inflight.delete(url);
      return data;
    })
    .catch((err) => {
      inflight.delete(url);
      throw err;
    });

  inflight.set(url, request);
  return request;
};

export const useLazySource = (url: string) => {
  const [state, setState] = useState<{
    url: string;
    source: LazySource | null;
    status: LazySourceStatus;
  }>(() => {
    const cached = sourceCache.get(url) ?? null;
    return { url, source: cached, status: cached ? "ready" : "idle" };
  });

  const cachedNow = sourceCache.get(url) ?? null;
  const currentSource = state.url === url ? (state.source ?? cachedNow) : cachedNow;
  const currentStatus: LazySourceStatus =
    state.url === url ? state.status : currentSource ? "ready" : "idle";

  const load = useCallback(() => {
    const hit = sourceCache.get(url);
    if (hit) {
      setState({ url, source: hit, status: "ready" });
      return;
    }
    setState((prev) =>
      prev.url === url && prev.status === "loading"
        ? prev
        : { url, source: null, status: "loading" },
    );
    fetchJsonOnce(url, sourceCache, sourceInflight)
      .then((next) => setState({ url, source: next, status: "ready" }))
      .catch(() => setState({ url, source: null, status: "error" }));
  }, [url]);

  return { source: currentSource, status: currentStatus, load };
};

export const useLazySpecimens = (url: string | undefined, specimenId: string) => {
  const [state, setState] = useState<{
    url: string | undefined;
    map: SpecimensMap | null;
    status: LazySourceStatus;
  }>(() => {
    const cached = url ? (specimensCache.get(url) ?? null) : null;
    return { url, map: cached, status: cached ? "ready" : "idle" };
  });

  const cachedNow = url ? (specimensCache.get(url) ?? null) : null;
  const activeMap = state.url === url ? (state.map ?? cachedNow) : cachedNow;
  const status: LazySourceStatus = state.url === url ? state.status : activeMap ? "ready" : "idle";

  const load = useCallback(() => {
    if (!url) return;
    const hit = specimensCache.get(url);
    if (hit) {
      setState({ url, map: hit, status: "ready" });
      return;
    }
    setState((prev) =>
      prev.url === url && prev.status === "loading" ? prev : { url, map: null, status: "loading" },
    );
    fetchJsonOnce(url, specimensCache, specimensInflight)
      .then((next) => setState({ url, map: next, status: "ready" }))
      .catch(() => setState({ url, map: null, status: "error" }));
  }, [url]);

  return { files: activeMap?.[specimenId] ?? null, status, load };
};
