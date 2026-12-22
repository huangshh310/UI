/**
 * 从单一事实源同步跨框架内核数据，消除双端手动复制导致的漂移。
 *
 * 同步内容：
 *   1. packages/ui/src/components/<slug>/<slug>.data.ts 的 UX 规格
 *      → packages/web-components/src/ux/part-01..20.ts；
 *   2. file-type 的共享数据表、字形、解析逻辑与类型色 CSS
 *      → packages/web-components/src/components/file-type-data.ts、
 *        file-type-glyphs-data.ts、file-type-resolve.ts
 *        与 packages/web-components/src/styles/file-type-colors.css。
 *
 * 用法：pnpm ux:sync
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { COMPONENTS_DIR, ROOT } from "./registry/constants.mjs";

const WC_UX_DIR = join(ROOT, "packages/web-components/src/ux");
const WC_COMPONENTS_DIR = join(ROOT, "packages/web-components/src/components");
const WC_STYLES_DIR = join(ROOT, "packages/web-components/src/styles");
const UI_FILE_TYPE_DIR = join(COMPONENTS_DIR, "file-type");
const PARTS_COUNT = 20;

/** 数据模块头部提示 */
const SYNCED_BANNER =
  "/** 本文件由 scripts/sync-ux-kernel.mjs 从 packages/ui/src/components/file-type 单源同步生成，请勿手工修改。 */\n";

/** 评估纯数据导出对象：data.ts 文件刻意保持无表达式字面量，可直接求值 */
const parseDataObject = (filePath, exportName) => {
  const source = readFileSync(filePath, "utf8");
  const match = source.match(new RegExp(`${exportName}[^=]*=\\s*(\\{[\\s\\S]*\\});\\s*$`));
  if (!match) throw new Error(`无法解析数据文件：${filePath}`);
  return new Function(`"use strict"; return (${match[1]});`)();
};

/** UX 规格解析：不含 UxElementSpec 导出的共享数据文件返回 null（走独立同步通道） */
const parseSpec = (filePath) => {
  const source = readFileSync(filePath, "utf8");
  const match = source.match(/:\s*UxElementSpec\s*=\s*(\{[\s\S]*\});\s*$/);
  // file-type 的 data.ts 是共享数据表（无 UxElementSpec），走独立同步通道；
  // 其他组件规格注解漂移时必须抛错暴露，而不是静默从内核分片中消失
  if (!match && filePath.includes("file-type")) return null;
  if (!match) throw new Error(`无法解析规格文件：${filePath}`);
  return new Function(`"use strict"; return (${match[1]});`)();
};

/** UX 规格收集：跳过共享数据型 data.ts（无 UxElementSpec），file-type 走独立通道 */
const collectSpecs = () => {
  const specs = [];
  for (const slug of readdirSync(COMPONENTS_DIR)) {
    const filePath = join(COMPONENTS_DIR, slug, `${slug}.data.ts`);
    if (!existsSync(filePath)) continue;
    const spec = parseSpec(filePath);
    if (!spec) continue;
    specs.push(spec);
  }
  return specs.toSorted((a, b) => a.id.localeCompare(b.id));
};

const formatPart = (partNumber, specs) => {
  const label = String(partNumber).padStart(2, "0");
  const body = JSON.stringify(specs, null, 2);
  return `/** 跨框架交互元素规格分片 ${label}（由 scripts/sync-ux-kernel.mjs 从 packages/ui 单源同步生成）。 */\nimport type { UxKernelSpec } from "../components/ux-runtime.js";\n\nexport const UX_SPECS_PART_${label}: readonly UxKernelSpec[] = ${body};\n`;
};

const syncUxSpecs = () => {
  const specs = collectSpecs();
  const perPart = Math.ceil(specs.length / PARTS_COUNT);
  const shardEntries = [];
  for (let i = 0; i < PARTS_COUNT; i += 1) {
    const slice = specs.slice(i * perPart, (i + 1) * perPart);
    const label = String(i + 1).padStart(2, "0");
    writeFileSync(join(WC_UX_DIR, `part-${label}.ts`), formatPart(i + 1, slice));
    for (const spec of slice) {
      shardEntries.push(`  ${JSON.stringify(spec.slug)}: ${i + 1},`);
    }
  }
  const mid = Math.ceil(shardEntries.length / 2);
  writeFileSync(
    join(WC_UX_DIR, "shard-map-a.ts"),
    `/** 跨框架交互元素分片映射前半部（自动生成，请勿手工修改）。 */\nexport const UX_SLUG_SHARD_A: Readonly<Record<string, number>> = {\n${shardEntries.slice(0, mid).join("\n")}\n};\n`,
  );
  writeFileSync(
    join(WC_UX_DIR, "shard-map-b.ts"),
    `/** 跨框架交互元素分片映射后半部（自动生成，请勿手工修改）。 */\nexport const UX_SLUG_SHARD_B: Readonly<Record<string, number>> = {\n${shardEntries.slice(mid).join("\n")}\n};\n`,
  );
  writeFileSync(
    join(WC_UX_DIR, "shard-map.ts"),
    `/** 跨框架交互元素 slug 到分片编号映射（自动生成，请勿手工修改）。 */\nimport { UX_SLUG_SHARD_A } from "./shard-map-a.js";\nimport { UX_SLUG_SHARD_B } from "./shard-map-b.js";\n\nexport const UX_SLUG_SHARD: Readonly<Record<string, number>> = {\n  ...UX_SLUG_SHARD_A,\n  ...UX_SLUG_SHARD_B,\n};\n`,
  );
  console.log(`已同步 ${specs.length} 个 UX 规格至 packages/web-components/src/ux/part-01..20.ts`);
};

/** 单条类型色规则：颜色覆盖（fill/glyph/foreground）作为 CSS 变量随规则写入 */
const colorRule = (type, entry) => {
  const declarations = [`color: ${entry.hex}`];
  if (entry.fill) declarations.push(`--file-type-fill: ${entry.fill}`);
  if (entry.glyph) declarations.push(`--file-type-glyph: ${entry.glyph}`);
  if (entry.foreground) declarations.push(`--file-type-foreground: ${entry.foreground}`);
  return `  matt-file-type[data-type="${type}"] {\n    ${declarations.join(";\n    ")};\n  }`;
};

/**
 * file-type：数据与解析逻辑逐字复制（保持类型标注），
 * 类型色从同一份数据生成为 attribute 选择器 CSS——
 * SSR 无客户端 JS 时颜色已完整，颜色覆盖作为 CSS 变量随规则写入。
 */
const syncFileType = () => {
  const FILES = ["file-type.data.ts", "file-type-glyphs-data.ts", "file-type-resolve.ts"];
  // 复制前验证纯数据约束仍然成立：违规的表达式会在评估时直接抛错
  const data = parseDataObject(join(UI_FILE_TYPE_DIR, "file-type.data.ts"), "FILE_TYPE_DATA");
  parseDataObject(join(UI_FILE_TYPE_DIR, "file-type-glyphs-data.ts"), "FILE_TYPE_GLYPHS_DATA");
  for (const file of FILES) {
    const source = readFileSync(join(UI_FILE_TYPE_DIR, file), "utf8");
    writeFileSync(join(WC_COMPONENTS_DIR, file), `${SYNCED_BANNER}${source}`);
  }

  // 未知扩展名解析到 file 家族：按 data-category 提供 fill/glyph 回落，
  // 排在所有 data-type 规则之前，让有品牌色的扩展名照常覆盖
  const fileEntry = data.categoryColors.file;
  const rules = [
    ...(fileEntry
      ? [colorRule("file", fileEntry).replace('[data-type="file"]', '[data-category="file"]')]
      : []),
    ...Object.entries(data.categoryColors).map(([category, entry]) => colorRule(category, entry)),
    ...Object.entries(data.extensions).map(([type, entry]) => colorRule(type, entry)),
  ];
  const css = `/* 本文件由 scripts/sync-ux-kernel.mjs 从 file-type.data.ts 单源同步生成，请勿手工修改。 */\n/* matt-file-type 的类型色契约：SSR 无 JS 时按 data-type 即可上色。 */\n@layer matt-ui.components {\n${rules.join("\n\n")}\n}\n`;
  writeFileSync(join(WC_STYLES_DIR, "file-type-colors.css"), css);
  console.log(
    `已同步 file-type 数据、解析逻辑与 ${rules.length} 条类型色规则至 packages/web-components/`,
  );
};

const main = () => {
  syncUxSpecs();
  syncFileType();
};

main();
