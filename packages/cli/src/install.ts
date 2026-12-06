/** matt-ui Registry 的安装编排：递归组件、源码文件、内置 utils、token 与 npm 依赖。 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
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

const targetPath = (cwd: string, target: string) => {
  const relativeTarget = target.startsWith("@ui/")
    ? join("src/components/ui", target.slice(4))
    : target.startsWith("@/")
      ? join("src", target.slice(2))
      : target;
  const root = resolve(cwd);
  const resolved = resolve(root, relativeTarget);
  const inside = relative(root, resolved);
  if (inside.startsWith("..") || isAbsolute(inside)) {
    throw new Error(`Registry target 指向项目目录之外：${target}`);
  }
  return resolved;
};

const copyFiles = async (cwd: string, source: RegistrySource, items: RegistryItem[]) => {
  for (const item of items) {
    for (const file of item.files) {
      const target = targetPath(cwd, file.target);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, await readRegistryFile(source, file.path));
    }
  }
};

const writeUtils = (cwd: string) => {
  const file = join(cwd, "src/lib/utils.ts");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, UTILS_SOURCE);
};

const dependencies = (items: RegistryItem[], needsUtils: boolean) => [
  ...new Set([
    ...items.flatMap((item) => item.dependencies ?? []),
    ...(needsUtils ? ["clsx@2.1.1", "tailwind-merge@3.7.0"] : []),
  ]),
];

const packageManager = (cwd: string) => {
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(cwd, "bun.lock"))) return "bun";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn";
  return "npm";
};

const installDependencies = (cwd: string, packages: string[]) => {
  if (!packages.length) return;
  const manager = packageManager(cwd);
  const command = manager === "npm" ? ["install", ...packages] : ["add", ...packages];
  execFileSync(manager, command, { cwd, stdio: "inherit" });
};

export const installComponents = async (options: InstallOptions): Promise<void> => {
  const source = await loadRegistry(options.registrySource);
  const { items, needsUtils } = resolveItems(source, options.names);
  await copyFiles(options.cwd, source, items);
  if (needsUtils) writeUtils(options.cwd);
  writeTokens(options.cwd, items);
  if (!options.skipInstall) installDependencies(options.cwd, dependencies(items, needsUtils));
};
