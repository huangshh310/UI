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

/** 把一段 TSX 源码高亮为 HTML，带浅色与深色两套配色变量与构建期去重缓存 */
export const highlightCode = (code: string): Promise<string> => {
  const normalized = code.trim();
  const cached = highlightCache.get(normalized);
  if (cached) return cached;
  const pending = codeToHtml(normalized, {
    lang: "tsx",
    themes: { light: "min-light", dark: "min-dark" },
    defaultColor: false,
  });
  highlightCache.set(normalized, pending);
  return pending;
};

/** 某个示例高亮后的源码：按真实 Registry 组件名精确拆分导入语句 */
export const highlightSpecimen = async (file: string, registryName: string): Promise<string> => {
  const raw = await readFile(join(DEMOS_DIR, file), "utf8");
  const code = rewriteDemoImports(raw.replace(HEADER_COMMENT, ""), registryName);
  return highlightCode(code);
};

/** 组件本身的完整源码，即使用者通过 CLI 安装到的那个文件 */
export const highlightComponentSource = async (registryName: string): Promise<string> => {
  const raw = await readFile(join(REGISTRY_UI_DIR, `${registryName}.tsx`), "utf8");
  return highlightCode(raw.replace(GENERATED_BANNER, ""));
};

/** 高亮共享 Web Components 内核的一个或多个真实源码文件 */
export const highlightWebComponentSource = async (files: string[]): Promise<string> => {
  const sections = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(join(WEB_COMPONENTS_DIR, file), "utf8");
      return `// ${file}\n${raw.trim()}`;
    }),
  );
  return highlightCode(sections.join("\n\n"));
};
