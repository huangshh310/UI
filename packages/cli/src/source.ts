/** Registry 清单与文件的读取：支持本地路径、URL 与 GitHub owner/repo 简写。 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { RegistryIndex } from "./install.types.js";

export interface RegistrySource {
  base: string;
  index: RegistryIndex;
  remote: boolean;
}

const githubIndexUrl = (repo: string) =>
  `https://raw.githubusercontent.com/${repo}/main/registry.json`;

const isGithubShorthand = (source: string) =>
  !source.startsWith("http") && !source.includes("\\") && /^[\w.-]+\/[\w.-]+$/.test(source);

const readText = async (location: string): Promise<string> => {
  if (location.startsWith("http")) {
    const response = await fetch(location);
    if (!response.ok) throw new Error(`无法读取 Registry：${location}`);
    return response.text();
  }
  return readFileSync(location, "utf8");
};

const indexLocation = (source: string): string => {
  if (isGithubShorthand(source)) return githubIndexUrl(source);
  if (source.startsWith("http")) return source;
  const path = resolve(source);
  return statSync(path).isDirectory() ? join(path, "registry.json") : path;
};

export const loadRegistry = async (source: string): Promise<RegistrySource> => {
  const location = indexLocation(source);
  const index = JSON.parse(await readText(location)) as RegistryIndex;
  const remote = location.startsWith("http");
  const base = remote ? new URL(".", location).toString() : dirname(location);
  return { base, index, remote };
};

export const readRegistryFile = async (source: RegistrySource, path: string): Promise<string> => {
  if (source.remote) return readText(new URL(path, source.base).toString());
  const file = join(source.base, path);
  if (!existsSync(file)) throw new Error(`Registry 文件不存在：${file}`);
  return readFileSync(file, "utf8");
};
