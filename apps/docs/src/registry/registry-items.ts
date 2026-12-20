/**
 * 读取仓库根目录生成的 registry.json：安装依赖与组件间依赖以 Registry 产物为唯一事实源，
 * 展示站不再手工维护依赖清单。只在服务端（构建时）运行。
 */
import { readFileSync } from "node:fs";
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

const REGISTRY_JSON = join(process.cwd(), "../../registry.json");

// registry.json 由 pnpm registry:generate 生成，结构经 pnpm registry:validate 校验
const registryJson: { items: RegistryJsonItem[] } = JSON.parse(readFileSync(REGISTRY_JSON, "utf8"));

const ITEMS: ReadonlyMap<string, RegistryJsonItem> = new Map(
  registryJson.items.map((item) => [item.name, item]),
);

export const registryItemDeps = (registryName: string): RegistryItemDeps => {
  const item = ITEMS.get(registryName);
  if (!item)
    throw new Error(`registry.json 中没有条目 ${registryName}，请先运行 pnpm registry:generate`);
  return {
    dependencies: item.dependencies ?? [],
    components: (item.registryDependencies ?? [])
      .filter((dependency) => dependency !== "utils")
      .map((dependency) => dependency.split("/").at(-1) ?? dependency),
  };
};
