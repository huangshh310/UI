/**
 * 读取并高亮要展示的源码。只在服务端运行。
 *
 * 使用 globalThis 持久化单例 Shiki 高亮器、高亮结果缓存与公开符号映射表，
 * 避免 next dev 热更新或多路由请求反复扫描 869 个组件目录与重新初始化 WASM 语法树。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createHighlighter, type Highlighter } from "shiki";

const DEMOS_DIR = join(process.cwd(), "src/demos");
const REGISTRY_UI_DIR = join(process.cwd(), "../../registry/ui");
const WEB_COMPONENTS_DIR = join(process.cwd(), "../../packages/web-components/src/components");
const COMPONENT_ROOTS = [
  join(process.cwd(), "../../packages/ui/src/components"),
  join(process.cwd(), "../../packages/motion/src/components"),
  join(process.cwd(), "../../packages/screens/src/components"),
];

const HEADER_COMMENT = /\/\*\*[\s\S]*?\*\/\n/;
const GENERATED_BANNER = /^\/\/ 本文件由[^\n]*\n/;
const WORKSPACE_IMPORT =
  /import\s+(type\s+)?\{([\s\S]*?)\}\s*from\s*"@matt-ui\/(?:ui\/catalog|ui|motion|screens)";?/g;

interface GlobalSourceCaches {
  highlighterPromise?: Promise<Highlighter>;
  highlightCache?: Map<string, Promise<string>>;
  symbolMapCache?: Map<string, string>;
}

const globalCaches = globalThis as unknown as GlobalSourceCaches;

const getHighlightCache = (): Map<string, Promise<string>> => {
  globalCaches.highlightCache ??= new Map<string, Promise<string>>();
  return globalCaches.highlightCache;
};

const getHighlighter = (): Promise<Highlighter> => {
  globalCaches.highlighterPromise ??= createHighlighter({
    themes: ["min-light", "min-dark"],
    langs: ["tsx"],
  });
  return globalCaches.highlighterPromise;
};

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

const getSymbolToSlug = (): Map<string, string> => {
  if (globalCaches.symbolMapCache) return globalCaches.symbolMapCache;
  const map = new Map<string, string>();
  for (const base of COMPONENT_ROOTS) {
    if (!existsSync(/* turbopackIgnore: true */ base)) continue;
    for (const slug of readdirSync(/* turbopackIgnore: true */ base)) {
      registerExportsFromFile(join(base, slug, "index.ts"), slug, map);
    }
  }
  globalCaches.symbolMapCache = map;
  return map;
};

export const rewriteDemoImports = (code: string, fallbackSlug: string): string => {
  const symbolMap = getSymbolToSlug();
  return code.replace(
    WORKSPACE_IMPORT,
    (_stmt, isType: string | undefined, rawSpecifiers: string) => {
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
      const prefix = isType ? "type " : "";
      return [...grouped.entries()]
        .map(
          ([slug, names]) =>
            `import ${prefix}{ ${names.join(", ")} } from "@/components/ui/${slug}";`,
        )
        .join("\n");
    },
  );
};

const CONTRAST_SAFE_COLORS = {
  "min-light": {
    "#d32f2f": "#c62828",
    "#1976d2": "#1565c0",
    "#22863a": "#1b7232",
    "#c2c3c5": "#5f6670",
  },
  "min-dark": { "#6b737c": "#8b949e" },
};

export const highlightCode = (code: string): Promise<string> => {
  const normalized = code.trim();
  const cache = getHighlightCache();
  const cached = cache.get(normalized);
  if (cached) return cached;
  const pending = getHighlighter().then((highlighter) =>
    highlighter.codeToHtml(normalized, {
      lang: "tsx",
      themes: { light: "min-light", dark: "min-dark" },
      defaultColor: false,
      colorReplacements: CONTRAST_SAFE_COLORS,
    }),
  );
  cache.set(normalized, pending);
  return pending;
};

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

/**
 * 「源码」页签的响应负载：files 承载全部文件代码与高亮 HTML，避免顶层重复序列化双份百万字节字符串。
 */
export interface SourceDocument {
  path: string;
  code?: string;
  html?: string;
  files: SpecimenFile[];
}

export const readComponentSource = async (registryName: string): Promise<SourceDocument> => {
  const raw = await readFile(join(REGISTRY_UI_DIR, `${registryName}.tsx`), "utf8");
  const code = raw.replace(GENERATED_BANNER, "").trim();
  const path = `components/ui/${registryName}.tsx`;
  const html = await highlightCode(code);
  return { path, files: [{ name: path, code, html }] };
};

export const readWebComponentSource = async (files: string[]): Promise<SourceDocument> => {
  const items = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(join(WEB_COMPONENTS_DIR, file), "utf8");
      const code = raw.trim();
      return { name: file, code, html: await highlightCode(code) };
    }),
  );
  return {
    path: files.map((file) => `@matt-ui/web-components/src/components/${file}`).join("、"),
    files: items,
  };
};

const RELATIVE_IMPORT = /^import\s[\s\S]*?\sfrom\s+"\.{1,2}\/[^"]*";\n/gm;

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
