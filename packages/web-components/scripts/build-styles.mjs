/**
 * 构建跨框架组件的静态样式分发。
 * 按文件名稳定排序合并，保证 dist/styles.css 是可重复生成的产物。
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDirectory = path.join(root, "src/styles");
const output = path.join(root, "dist/styles.css");

const files = (await readdir(sourceDirectory)).filter((file) => file.endsWith(".css")).toSorted();
const parts = await Promise.all(
  files.map(async (file) => {
    const content = await readFile(path.join(sourceDirectory, file), "utf8");
    return `/* ${file} */\n${content.trim()}\n`;
  }),
);

await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, parts.join("\n"));
