/**
 * 读取并高亮要展示的源码。只在服务端（构建时）运行。
 *
 * 示例的源码直接读自正在运行的示例文件，组件的源码读自生成的 Registry 文件，
 * 保证「看到的代码」与「实际安装到的代码」是同一份。
 * 内置 Shiki 高亮缓存与多符号跨组件导入拆分改写，大幅加速 SSG 并保证复制即编译通过。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { codeToHtml } from "shiki";

const DEMOS_DIR = join(process.cwd(), "src/demos");
const REGISTRY_UI_DIR = join(process.cwd(), "../../registry/ui");
const WEB_COMPONENTS_DIR = join(process.cwd(), "../../packages/web-components/src/components");
const COMPONENT_ROOTS = [
  join(process.cwd(), "../../packages/ui/src/components"),
  join(process.cwd(), "../../packages/motion/src/components"),
];

const HEADER_COMMENT = /\/\*\*[\s\S]*?\*\/\n/;
const GENERATED_BANNER = /^\/\/ 本文件由[^\n]*\n/;
const WORKSPACE_IMPORT =
  /import\s*\{([\s\S]*?)\}\s*from\s*"@matt-ui\/(?:ui\/catalog|ui|motion)";?/g;

const highlightCache = new Map<string, Promise<string>>();
let symbolMapCache: Map<string, string> | null = null;

const registerExportsFromFile = (indexFile: string, slug: string, map: Map<string, string>) => {
  if (!existsSync(indexFile)) return;
  const content = readFileSync(indexFile, "utf8");
  for (const match of content.matchAll(/export\s+(?:type\s+)?\{([\s\S]*?)\}/g)) {
    for (const raw of (match[1] ?? "").split(",")) {
      const exported = raw
        .replace(/\btype\s+/g, "")
        .trim()
        .split(/\s+as\s+/)
        .at(-1)
        ?.trim();
      if (exported && !map.has(exported)) map.set(exported, slug);
    }
  }
};

/** 惰性建立“公开导出符号 -> Registry slug”映射表，供多组件示例精确拆分导入路径 */
const getSymbolToSlug = (): Map<string, string> => {
  if (symbolMapCache) return symbolMapCache;
  const map = new Map<string, string>();
  for (const base of COMPONENT_ROOTS) {
    if (!existsSync(/* turbopackIgnore: true */ base)) continue;
    for (const slug of readdirSync(/* turbopackIgnore: true */ base)) {
      registerExportsFromFile(join(base, slug, "index.ts"), slug, map);
    }
  }
  symbolMapCache = map;
  return map;
};

/** 将 @matt-ui/ui、@matt-ui/ui/catalog 与 @matt-ui/motion 导入按符号拆分为消费方 @/components/ui/<slug> */
export const rewriteDemoImports = (code: string, fallbackSlug: string): string => {
  const symbolMap = getSymbolToSlug();
  return code.replace(WORKSPACE_IMPORT, (_stmt, rawSpecifiers: string) => {
    const grouped = new Map<string, string[]>();
    for (const item of rawSpecifiers
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)) {
      const symbolName =
        item
          .replace(/^type\s+/, "")
          .split(/\s+as\s+/)[0]
          ?.trim() ?? "";
      const slug = symbolMap.get(symbolName) ?? fallbackSlug;
      grouped.set(slug, [...(grouped.get(slug) ?? []), item]);
    }
    return [...grouped.entries()]
      .map(([slug, names]) => `import { ${names.join(", ")} } from "@/components/ui/${slug}";`)
      .join("\n");
  });
};

/**
 * min-light / min-dark 中对比度不足 4.5:1 的词法颜色（关键字、字符串、标签、注释）
 * 按原色相加深或提亮，保证代码面板在 --site-stage 浅色 #f2f3f7 与深色 #111216 底色上满足 WCAG AA。
 */
const CONTRAST_SAFE_COLORS = {
  "min-light": {
    "#d32f2f": "#c62828",
    "#1976d2": "#1565c0",
    "#22863a": "#1b7232",
    "#c2c3c5": "#5f6670",
  },
  "min-dark": { "#6b737c": "#8b949e" },
};

/** 把一段 TSX 源码高亮为 HTML，带浅色与深色两套配色变量与构建期去重缓存 */
export const highlightCode = (code: string): Promise<string> => {
  const normalized = code.trim();
  const cached = highlightCache.get(normalized);
  if (cached) return cached;
  const pending = codeToHtml(normalized, {
    lang: "tsx",
    themes: { light: "min-light", dark: "min-dark" },
    defaultColor: false,
    colorReplacements: CONTRAST_SAFE_COLORS,
  });
  highlightCache.set(normalized, pending);
  return pending;
};

/** 示例代码中的一个文件：示例主文件，或它引用的同目录 Demo 数据/辅助文件 */
export interface SpecimenFile {
  name: string;
  code: string;
  html: string;
}

const LOCAL_IMPORT = /from\s+"\.\/([^"]+)"/g;

const readDemoFile = async (dir: string, name: string, registryName: string) => {
  const filePath = join(/* turbopackIgnore: true */ DEMOS_DIR, dir, name);
  const raw = await readFile(/* turbopackIgnore: true */ filePath, "utf8");
  const code = rewriteDemoImports(raw.replace(HEADER_COMMENT, ""), registryName).trim();
  return { name, code, html: await highlightCode(code) };
};

const resolveLocalDemoNames = (dir: string, code: string): string[] =>
  [...new Set([...code.matchAll(LOCAL_IMPORT)].map((match) => match[1]))]
    .map((name) =>
      [`${name}.tsx`, `${name}.ts`].find((candidate) => {
        const filePath = join(/* turbopackIgnore: true */ DEMOS_DIR, dir, candidate);
        return existsSync(/* turbopackIgnore: true */ filePath);
      }),
    )
    .filter((name): name is string => name !== undefined);

const collectUnvisitedDeps = (
  dir: string,
  batch: readonly SpecimenFile[],
  visited: Set<string>,
): string[] => {
  const next: string[] = [];
  for (const dep of batch.flatMap((item) => resolveLocalDemoNames(dir, item.code))) {
    if (visited.has(dep)) continue;
    visited.add(dep);
    next.push(dep);
  }
  return next;
};

/**
 * 某个示例的完整代码：示例主文件 + 它递归导入的同目录文件（Demo 数据、辅助部件），
 * 导入语句按真实 Registry 组件名拆分，复制后即可在使用者项目中编译。
 */
export const readSpecimenFiles = async (
  file: string,
  registryName: string,
): Promise<SpecimenFile[]> => {
  const [dir = "", main = file] = file.split("/");
  const visited = new Set<string>([main]);
  const result: SpecimenFile[] = [];
  let queue: string[] = [main];

  while (queue.length > 0) {
    const batch = await Promise.all(queue.map((name) => readDemoFile(dir, name, registryName)));
    result.push(...batch);
    queue = collectUnvisitedDeps(dir, batch, visited);
  }

  return result;
};

/** 「源码」页签的一份源码：安装后的位置、原文（供复制）、高亮 HTML 与可选多文件列表 */
export interface SourceDocument {
  path: string;
  code: string;
  html: string;
  files?: SpecimenFile[];
}

/** 组件本身的完整源码，即使用者通过 CLI 安装到的那个文件 */
export const readComponentSource = async (registryName: string): Promise<SourceDocument> => {
  const raw = await readFile(join(REGISTRY_UI_DIR, `${registryName}.tsx`), "utf8");
  const code = raw.replace(GENERATED_BANNER, "").trim();
  const path = `components/ui/${registryName}.tsx`;
  const html = await highlightCode(code);
  return { path, code, html, files: [{ name: path, code, html }] };
};

/** 共享 Web Components 内核的一个或多个真实源码文件 */
export const readWebComponentSource = async (files: string[]): Promise<SourceDocument> => {
  const items = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(join(WEB_COMPONENTS_DIR, file), "utf8");
      const code = raw.trim();
      return { name: file, code, html: await highlightCode(code) };
    }),
  );
  const code = items.map((item) => `// ${item.name}\n${item.code}`).join("\n\n");
  return {
    path: files.map((file) => `@matt-ui/web-components/src/components/${file}`).join("、"),
    code,
    html: await highlightCode(code),
    files: items,
  };
};

/** 组件目录内的相对导入在安装后的单文件中已合并，类型展示时去掉，只保留第三方与 react 导入 */
const RELATIVE_IMPORT = /^import\s[\s\S]*?\sfrom\s+"\.{1,2}\/[^"]*";\n/gm;

/** 组件公开类型（<name>.types.ts），安装后位于同一个组件文件内 */
export const readComponentTypes = async (
  registryName: string,
): Promise<{ code: string; html: string } | null> => {
  const file = COMPONENT_ROOTS.map((root) =>
    join(root, registryName, `${registryName}.types.ts`),
  ).find((path) => existsSync(path));
  if (!file) return null;
  const raw = await readFile(file, "utf8");
  const code = raw.replace(HEADER_COMMENT, "").replace(RELATIVE_IMPORT, "").trim();
  return { code, html: await highlightCode(code) };
};
