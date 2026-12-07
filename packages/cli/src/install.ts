/** matt-ui Registry 的安装编排：递归组件、路径白名单校验、内置 utils、token 与精确锁版依赖。 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { writeTokens } from "./css.js";
import type { InstallOptions, RegistryItem } from "./install.types.js";
import { loadRegistry, readRegistryFile, type RegistrySource } from "./source.js";

const UTILS_SOURCE = `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;

const EXACT_PKG_SPEC =
  /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*@\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

const itemName = (input: string) =>
  input
    .split("/")
    .filter(Boolean)
    .at(-1)
    ?.replace(/\.json$/, "") ?? input;

const resolveItems = (source: RegistrySource, names: string[]) => {
  const items = new Map<string, RegistryItem>();
  let needsUtils = false;
  const visit = (input: string) => {
    const name = itemName(input);
    if (name === "utils") {
      needsUtils = true;
      return;
    }
    if (items.has(name)) return;
    const item = source.index.items.find((entry) => entry.name === name);
    if (!item) throw new Error(`Registry 中没有组件：${name}`);
    items.set(name, item);
    for (const dependency of item.registryDependencies ?? []) {
      if (dependency === "utils") needsUtils = true;
      else visit(dependency);
    }
  };
  names.forEach(visit);
  return { items: [...items.values()], needsUtils };
};

interface ProjectPaths {
  uiDir: string;
  utilsFile: string;
}

const stripAliasPrefix = (alias: string, hasSrc: boolean) => {
  const cleaned = alias.replace(/^@\//, "").replace(/^~\//, "");
  return hasSrc && !cleaned.startsWith("src/") ? join("src", cleaned) : cleaned;
};

const readComponentsConfig = (
  cwd: string,
): { aliases?: { ui?: string; utils?: string } } | null => {
  const configPath = join(cwd, "components.json");
  if (!existsSync(configPath)) return null;
  try {
    return JSON.parse(readFileSync(configPath, "utf8")) as {
      aliases?: { ui?: string; utils?: string };
    };
  } catch {
    return null;
  }
};

const resolveProjectPaths = (cwd: string): ProjectPaths => {
  const hasSrc = existsSync(join(cwd, "src"));
  const hasRootApp = existsSync(join(cwd, "app")) || existsSync(join(cwd, "components"));
  const defaultPrefix = hasSrc || !hasRootApp ? "src" : "";
  const aliases = readComponentsConfig(cwd)?.aliases;
  const uiDir = aliases?.ui
    ? stripAliasPrefix(aliases.ui, hasSrc)
    : join(defaultPrefix, "components/ui");
  const utilsBase = aliases?.utils
    ? stripAliasPrefix(aliases.utils, hasSrc)
    : join(defaultPrefix, "lib/utils");
  const utilsFile = utilsBase.endsWith(".ts") ? utilsBase : `${utilsBase}.ts`;
  return { uiDir, utilsFile };
};

/** 解析最近已存在祖先目录的真实路径，防止软链接指向项目目录之外 */
const assertInsideRealRoot = (root: string, candidate: string, originalTarget: string): void => {
  const rel = relative(root, candidate);
  if (rel.startsWith("..") || isAbsolute(rel)) {
    throw new Error(`Registry target 指向项目目录之外：${originalTarget}`);
  }
  let probe = candidate;
  while (!existsSync(probe)) {
    const parent = dirname(probe);
    if (parent === probe) break;
    probe = parent;
  }
  if (existsSync(probe)) {
    const realProbe = realpathSync(probe);
    const realRel = relative(root, realProbe);
    if (realRel.startsWith("..") || isAbsolute(realRel)) {
      throw new Error(`Registry target 经过软链接指向项目目录之外：${originalTarget}`);
    }
  }
};

const targetPath = (cwd: string, target: string, uiDir: string) => {
  if (!target.startsWith("@ui/")) {
    throw new Error(`非法 Registry target（仅允许 @ui/*）：${target}`);
  }
  const root = realpathSync(resolve(cwd));
  const uiRoot = resolve(root, uiDir);
  assertInsideRealRoot(root, uiRoot, uiDir);
  const resolved = resolve(uiRoot, target.slice(4));
  const relToUi = relative(uiRoot, resolved);
  if (relToUi.startsWith("..") || isAbsolute(relToUi)) {
    throw new Error(`Registry target 指向组件目录之外：${target}`);
  }
  assertInsideRealRoot(root, resolved, target);
  return resolved;
};

const copyFiles = async (
  cwd: string,
  source: RegistrySource,
  items: RegistryItem[],
  uiDir: string,
  overwrite: boolean,
) => {
  for (const item of items) {
    for (const file of item.files) {
      const target = targetPath(cwd, file.target, uiDir);
      if (existsSync(target) && !overwrite) continue;
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, await readRegistryFile(source, file.path));
    }
  }
};

const writeUtils = (cwd: string, utilsRelPath: string, overwrite: boolean) => {
  const root = realpathSync(resolve(cwd));
  const file = resolve(root, utilsRelPath);
  assertInsideRealRoot(root, file, utilsRelPath);
  if (existsSync(file) && !overwrite) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, UTILS_SOURCE);
};

export const validateDependencySpecs = (packages: string[]): void => {
  for (const pkg of packages) {
    if (!EXACT_PKG_SPEC.test(pkg)) {
      throw new Error(`拒绝安装非精确版本或非法依赖说明符：${pkg}`);
    }
  }
};

const dependencies = (items: RegistryItem[], needsUtils: boolean) => [
  ...new Set([
    ...items.flatMap((item) => item.dependencies ?? []),
    ...(needsUtils ? ["clsx@2.1.1", "tailwind-merge@3.7.0"] : []),
  ]),
];

const findUp = (start: string, filename: string): boolean => {
  let dir = resolve(start);
  while (true) {
    if (existsSync(join(dir, filename))) return true;
    const parent = dirname(dir);
    if (parent === dir) return false;
    dir = parent;
  }
};

export const detectPackageManager = (cwd: string): "pnpm" | "bun" | "yarn" | "npm" => {
  if (findUp(cwd, "pnpm-lock.yaml") || findUp(cwd, "pnpm-workspace.yaml")) return "pnpm";
  if (findUp(cwd, "bun.lock") || findUp(cwd, "bun.lockb")) return "bun";
  if (findUp(cwd, "yarn.lock")) return "yarn";
  return "npm";
};

const installDependencies = (cwd: string, packages: string[]) => {
  if (!packages.length) return;
  validateDependencySpecs(packages);
  const manager = detectPackageManager(cwd);
  const args =
    manager === "npm"
      ? ["install", "--save-exact", "--", ...packages]
      : manager === "yarn"
        ? ["add", "--exact", "--", ...packages]
        : ["add", "--save-exact", "--", ...packages];
  execFileSync(manager, args, { cwd, stdio: "inherit" });
};

export const installComponents = async (options: InstallOptions): Promise<void> => {
  const source = await loadRegistry(options.registrySource);
  const { items, needsUtils } = resolveItems(source, options.names);
  const paths = resolveProjectPaths(options.cwd);
  const overwrite = Boolean(options.overwrite);
  const pkgs = dependencies(items, needsUtils);
  validateDependencySpecs(pkgs);
  await copyFiles(options.cwd, source, items, paths.uiDir, overwrite);
  if (needsUtils) writeUtils(options.cwd, paths.utilsFile, overwrite);
  writeTokens(options.cwd, items);
  if (!options.skipInstall) installDependencies(options.cwd, pkgs);
};
