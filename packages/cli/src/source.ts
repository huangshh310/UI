/** Registry 清单与文件的读取：支持本地路径、HTTPS URL 与 GitHub owner/repo 简写。 */
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import type { RegistryIndex } from "./install.types.js";

export interface RegistrySource {
  base: string;
  index: RegistryIndex;
  remote: boolean;
}

const FETCH_TIMEOUT_MS = 15_000;
const LOCAL_HTTP_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

const githubIndexUrl = (repo: string) =>
  `https://raw.githubusercontent.com/${repo}/main/registry.json`;

const isGithubShorthand = (source: string) =>
  !source.startsWith("http") && !source.includes("\\") && /^[\w.-]+\/[\w.-]+$/.test(source);

const isRemoteUrl = (value: string) => /^https?:\/\//i.test(value);

const assertSafeRemoteUrl = (raw: string): URL => {
  const url = new URL(raw);
  if (url.protocol === "https:") return url;
  if (url.protocol === "http:" && LOCAL_HTTP_HOSTS.has(url.hostname)) return url;
  throw new Error(`拒绝使用不安全的非 HTTPS Registry 地址：${raw}`);
};

const readText = async (location: string): Promise<string> => {
  if (isRemoteUrl(location)) {
    const safeUrl = assertSafeRemoteUrl(location);
    const response = await fetch(safeUrl, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!response.ok) throw new Error(`无法读取 Registry（HTTP ${response.status}）：${location}`);
    return response.text();
  }
  return readFileSync(location, "utf8");
};

const indexLocation = (source: string): string => {
  if (isGithubShorthand(source)) return githubIndexUrl(source);
  if (isRemoteUrl(source)) return assertSafeRemoteUrl(source).toString();
  const path = resolve(source);
  return statSync(path).isDirectory() ? join(path, "registry.json") : path;
};

const assertValidIndex = (raw: unknown): RegistryIndex => {
  if (
    !raw ||
    typeof raw !== "object" ||
    !("items" in raw) ||
    !Array.isArray((raw as RegistryIndex).items)
  ) {
    throw new Error("Registry 清单格式无效：缺少 items 数组");
  }
  return raw as RegistryIndex;
};

export const loadRegistry = async (source: string): Promise<RegistrySource> => {
  const location = indexLocation(source);
  const index = assertValidIndex(JSON.parse(await readText(location)));
  const remote = isRemoteUrl(location);
  const base = remote ? new URL(".", location).toString() : realpathSync(dirname(location));
  return { base, index, remote };
};

export const readRegistryFile = async (source: RegistrySource, path: string): Promise<string> => {
  if (source.remote) {
    const baseUrl = assertSafeRemoteUrl(source.base);
    const resolved = assertSafeRemoteUrl(new URL(path, baseUrl).toString());
    if (resolved.origin !== baseUrl.origin || !resolved.pathname.startsWith(baseUrl.pathname)) {
      throw new Error(`Registry 文件地址越界或跨源：${path}`);
    }
    return readText(resolved.toString());
  }
  const baseRoot = realpathSync(source.base);
  const candidate = resolve(baseRoot, path);
  const rel = relative(baseRoot, candidate);
  if (rel.startsWith("..") || isAbsolute(rel)) {
    throw new Error(`Registry 文件路径指向源目录之外：${path}`);
  }
  if (!existsSync(candidate)) throw new Error(`Registry 文件不存在：${candidate}`);
  const realFile = realpathSync(candidate);
  const realRel = relative(baseRoot, realFile);
  if (realRel.startsWith("..") || isAbsolute(realRel)) {
    throw new Error(`Registry 文件软链接指向源目录之外：${path}`);
  }
  return readFileSync(realFile, "utf8");
};
