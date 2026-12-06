/** Tailwind 4 主题 token 块的生成与幂等写入。 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { RegistryItem } from "./install.types.js";

const START = "/* matt-ui tokens start */";
const END = "/* matt-ui tokens end */";

const colorNames = (items: RegistryItem[]) => [
  ...new Set(
    items.flatMap((item) => [
      ...Object.keys(item.cssVars?.light ?? {}),
      ...Object.keys(item.cssVars?.dark ?? {}),
    ]),
  ),
];

const mergeColors = (items: RegistryItem[], theme: "light" | "dark") =>
  Object.assign({}, ...items.map((item) => item.cssVars?.[theme] ?? {}));

const motionVars = (items: RegistryItem[]) =>
  Object.assign({}, ...items.map((item) => item.css?.["@layer base"]?.[":root"] ?? {}));

const declarations = (vars: Record<string, string>) =>
  Object.entries(vars)
    .map(([name, value]) => `  ${name.startsWith("--") ? name : `--${name}`}: ${value};`)
    .join("\n");

export const tokenBlock = (items: RegistryItem[]): string => {
  const colors = colorNames(items);
  const light = mergeColors(items, "light");
  const dark = mergeColors(items, "dark");
  const motion = motionVars(items);
  const theme = colors.map((name) => `  --color-${name}: var(--${name});`).join("\n");
  return `${START}
@theme inline {
${theme}
}

@layer base {
  :root {
${declarations({ ...motion, ...light })}
  }

  .dark {
${declarations(dark)}
  }
}
${END}`;
};

const cssPath = (cwd: string) => {
  for (const path of ["src/index.css", "src/app/globals.css", "app/globals.css"]) {
    if (existsSync(join(cwd, path))) return join(cwd, path);
  }
  return join(cwd, "src/index.css");
};

export const writeTokens = (cwd: string, items: RegistryItem[]): string => {
  const file = cssPath(cwd);
  mkdirSync(dirname(file), { recursive: true });
  const current = existsSync(file) ? readFileSync(file, "utf8") : '@import "tailwindcss";\n';
  const pattern = new RegExp(
    `${START.replaceAll("*", "\\*")}[\\s\\S]*?${END.replaceAll("*", "\\*")}`,
  );
  const next = pattern.test(current)
    ? current.replace(pattern, tokenBlock(items))
    : `${current.trimEnd()}\n\n${tokenBlock(items)}\n`;
  writeFileSync(file, next);
  return file;
};
