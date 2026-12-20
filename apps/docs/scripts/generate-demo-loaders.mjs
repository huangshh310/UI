/**
 * 生成示例按需加载映射 src/demos/demo-loaders.generated.ts。
 *
 * 每个以默认导出提供示例组件的 src/demos/<目录>/<文件>.tsx 对应一个 next/dynamic 入口：
 * 示例按文件拆成独立 chunk，页面只下载实际渲染的示例；文档清单因此保持纯数据，
 * 布局、目录与详情页的客户端包不再随示例数量增长。
 *
 * 产物不纳入版本管理，dev / build / typecheck 前自动生成。
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DEMOS_DIR = fileURLToPath(new URL("../src/demos/", import.meta.url));
const OUTPUT = join(DEMOS_DIR, "demo-loaders.generated.ts");
const DEFAULT_EXPORT = /^export default /m;

const demoFiles = readdirSync(DEMOS_DIR)
  .filter((dir) => !dir.startsWith("_") && statSync(join(DEMOS_DIR, dir)).isDirectory())
  .flatMap((dir) =>
    readdirSync(join(DEMOS_DIR, dir))
      .filter((file) => file.endsWith(".tsx"))
      .filter((file) => DEFAULT_EXPORT.test(readFileSync(join(DEMOS_DIR, dir, file), "utf8")))
      .map((file) => `${dir}/${file}`),
  )
  .toSorted();

const entries = demoFiles
  .map((file) => `  "${file}": dynamic(() => import("./${file.replace(/\.tsx$/, "")}")),`)
  .join("\n");

writeFileSync(
  OUTPUT,
  `// 本文件由 apps/docs/scripts/generate-demo-loaders.mjs 生成，请勿手工修改。
import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export const DEMO_LOADERS: Readonly<Record<string, ComponentType>> = {
${entries}
};
`,
);

console.log(`已生成 ${demoFiles.length} 个示例加载入口`);
