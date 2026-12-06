/** 从 pnpm lockfile 的 catalog 读取已在仓库中验证过的依赖版本。 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./constants.mjs";

let versions;

const readVersions = () => {
  if (versions) return versions;
  const lock = readFileSync(join(ROOT, "pnpm-lock.yaml"), "utf8");
  const catalogs = lock.match(/^catalogs:\n {2}default:\n([\s\S]*?)^importers:/m)?.[1] ?? "";
  versions = Object.fromEntries(
    [
      ...catalogs.matchAll(/^ {4}'?([^'\n]+)'?:\n {6}specifier: [^\n]+\n {6}version: ([^\n]+)$/gm),
    ].map((match) => [match[1], match[2]]),
  );
  return versions;
};

/** 返回 catalog 锁定的精确版本；非 workspace 依赖没有版本时返回空。 */
export const lockedDependencyVersion = (name) => readVersions()[name] ?? "";
