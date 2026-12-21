/**
 * 读取仓库根目录生成的 registry.json：安装依赖与组件间依赖以 Registry 产物为唯一事实源，
 * 展示站不再手工维护依赖清单。只在服务端运行，并按文件 mtime 自动刷新缓存以支持开发态热更新。
 */
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";

interface RegistryJsonItem {
  name: string;
  dependencies?: string[];
  registryDependencies?: string[];
}

export interface RegistryItemDeps {
  /** 需要安装的 npm 包，带 lockfile 中锁定的精确版本 */
  dependencies: string[];
  /** 本仓库内的其他组件（Registry 条目名），CLI 安装时自动一并写入 */
  components: string[];
}

const REGISTRY_JSON = join(/* turbopackIgnore: true */ process.cwd(), "../../registry.json");

let cachedMtimeMs = -1;
let cachedItems: ReadonlyMap<string, RegistryJsonItem> = new Map();

function loadRegistryItems(): ReadonlyMap<string, RegistryJsonItem> {
  const { mtimeMs } = statSync(/* turbopackIgnore: true */ REGISTRY_JSON);
  if (mtimeMs === cachedMtimeMs) return cachedItems;
  const parsed: { items: RegistryJsonItem[] } = JSON.parse(
    readFileSync(/* turbopackIgnore: true */ REGISTRY_JSON, "utf8"),
  );
  cachedItems = new Map(parsed.items.map((item) => [item.name, item]));
  cachedMtimeMs = mtimeMs;
  return cachedItems;
}

export const registryItemDeps = (registryName: string): RegistryItemDeps => {
  const item = loadRegistryItems().get(registryName);
  if (!item) {
    throw new Error(`registry.json 中没有条目 ${registryName}，请先运行 pnpm registry:generate`);
  }
  return {
    dependencies: item.dependencies ?? [],
    components: (item.registryDependencies ?? [])
      .filter((dependency) => dependency !== "utils")
      .map((dependency) => dependency.split("/").at(-1) ?? dependency),
  };
};
