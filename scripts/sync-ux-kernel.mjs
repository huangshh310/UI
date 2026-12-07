/**
 * 从单一事实源（packages/ui/src/components/<slug>/<slug>.data.ts）同步生成
 * packages/web-components/src/ux/part-01..20.ts，消除双端手动复制导致的漂移。
 *
 * 用法：pnpm ux:sync
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { COMPONENTS_DIR, ROOT } from "./registry/constants.mjs";

const WC_UX_DIR = join(ROOT, "packages/web-components/src/ux");
const PARTS_COUNT = 20;

const parseSpec = (filePath) => {
  const source = readFileSync(filePath, "utf8");
  const match = source.match(/:\s*UxElementSpec\s*=\s*(\{[\s\S]*\});\s*$/);
  if (!match) throw new Error(`无法解析规格文件：${filePath}`);
  return new Function(`"use strict"; return (${match[1]});`)();
};

const collectSpecs = () => {
  const specs = [];
  for (const slug of readdirSync(COMPONENTS_DIR)) {
    const filePath = join(COMPONENTS_DIR, slug, `${slug}.data.ts`);
    if (!existsSync(filePath)) continue;
    specs.push(parseSpec(filePath));
  }
  return specs.toSorted((a, b) => a.id.localeCompare(b.id));
};

const formatPart = (partNumber, specs) => {
  const label = String(partNumber).padStart(2, "0");
  const body = JSON.stringify(specs, null, 2);
  return `/** 跨框架交互元素规格分片 ${label}（由 scripts/sync-ux-kernel.mjs 从 packages/ui 单源同步生成）。 */\nimport type { UxKernelSpec } from "../components/ux-runtime.js";\n\nexport const UX_SPECS_PART_${label}: readonly UxKernelSpec[] = ${body};\n`;
};

const main = () => {
  const specs = collectSpecs();
  const perPart = Math.ceil(specs.length / PARTS_COUNT);
  for (let i = 0; i < PARTS_COUNT; i += 1) {
    const slice = specs.slice(i * perPart, (i + 1) * perPart);
    const label = String(i + 1).padStart(2, "0");
    writeFileSync(join(WC_UX_DIR, `part-${label}.ts`), formatPart(i + 1, slice));
  }
  console.log(`已同步 ${specs.length} 个 UX 规格至 packages/web-components/src/ux/part-01..20.ts`);
};

main();
