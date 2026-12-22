/**
 * 生成路由级与全量示例按需加载映射 src/demos/demo-loaders*.generated.ts。
 *
 * 保持顶层静态 dynamic(() => import("./...")) 形式，使 Next.js 编译期注入 loadableGenerated 预加载清单，
 * 同时将首页（9）、组件目录（309）、区块目录（486）、模板目录（72）与详情页加载图彻底解耦。
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SRC_DIR = fileURLToPath(new URL("../src/", import.meta.url));
const DEMOS_DIR = join(SRC_DIR, "demos");
const DEFAULT_EXPORT = /^export default /m;

const resolveCandidate = (basePath) => {
  const candidates = [basePath, `${basePath}.ts`, `${basePath}.tsx`, join(basePath, "index.ts")];
  return candidates.find((item) => existsSync(item) && statSync(item).isFile()) ?? null;
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    const basePath = specifier.startsWith("@/")
      ? join(SRC_DIR, specifier.slice(2))
      : specifier.startsWith(".") && context.parentURL?.startsWith("file:")
        ? resolve(dirname(fileURLToPath(context.parentURL)), specifier)
        : null;
    const hit = basePath ? resolveCandidate(basePath) : null;
    if (hit) return { url: pathToFileURL(hit).href, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});

const collectAllDemoFiles = () =>
  readdirSync(DEMOS_DIR)
    .filter((dir) => !dir.startsWith("_") && statSync(join(DEMOS_DIR, dir)).isDirectory())
    .flatMap((dir) =>
      readdirSync(join(DEMOS_DIR, dir))
        .filter((file) => file.endsWith(".tsx"))
        .filter((file) => DEFAULT_EXPORT.test(readFileSync(join(DEMOS_DIR, dir, file), "utf8")))
        .map((file) => `${dir}/${file}`),
    )
    .toSorted();

const heroFilesOf = (docs, validFiles) =>
  docs
    .flatMap((doc) => {
      const hero = doc.specimens[0]?.file;
      if (!hero) return [];
      if (!validFiles.has(hero)) {
        throw new Error(`组件 ${doc.slug} 的主示例 ${hero} 不存在或缺少默认导出`);
      }
      return [hero];
    })
    .toSorted();

const writeLoaderModule = (fileName, exportName, files) => {
  const entries = [...new Set(files)]
    .map((file) => `  "${file}": dynamic(() => import("./${file.replace(/\.tsx$/, "")}")),`)
    .join("\n");
  const content = `// 本文件由 apps/docs/scripts/generate-demo-loaders.mjs 生成，请勿手工修改。
import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export const ${exportName}: Readonly<Record<string, ComponentType>> = {
${entries}
};
`;
  const outputPath = join(DEMOS_DIR, fileName);
  if (!existsSync(outputPath) || readFileSync(outputPath, "utf8") !== content) {
    writeFileSync(outputPath, content);
  }
};

const allDemoFiles = collectAllDemoFiles();
const validFiles = new Set(allDemoFiles);
const registry = await import("../src/registry/registry.ts");

const featuredFiles = registry.FEATURED_ENTRIES.map((entry) => entry.hero.file).toSorted();
const componentHeroFiles = heroFilesOf(registry.CORE_COMPONENTS, validFiles);
const blockHeroFiles = heroFilesOf(registry.BLOCK_ITEMS, validFiles);
const templateHeroFiles = heroFilesOf(registry.TEMPLATE_ITEMS, validFiles);

writeLoaderModule("demo-loaders-featured.generated.ts", "FEATURED_DEMO_LOADERS", featuredFiles);
writeLoaderModule(
  "demo-loaders-components.generated.ts",
  "COMPONENTS_HERO_DEMO_LOADERS",
  componentHeroFiles,
);
writeLoaderModule("demo-loaders-blocks.generated.ts", "BLOCKS_HERO_DEMO_LOADERS", blockHeroFiles);
writeLoaderModule(
  "demo-loaders-templates.generated.ts",
  "TEMPLATES_HERO_DEMO_LOADERS",
  templateHeroFiles,
);
writeLoaderModule("demo-loaders.generated.ts", "DEMO_LOADERS", allDemoFiles);

console.log(
  `已生成示例加载入口：首页 ${featuredFiles.length} / 组件 ${componentHeroFiles.length} / 区块 ${blockHeroFiles.length} / 模板 ${templateHeroFiles.length} / 全量 ${allDemoFiles.length}`,
);
