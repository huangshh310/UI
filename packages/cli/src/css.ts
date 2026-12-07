/** Tailwind 4 主题 token 块的生成与幂等写入（含深色双选择器与 prefers-reduced-motion）。 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { RegistryItem } from "./install.types.js";

const START = "/* matt-ui tokens start */";
const END = "/* matt-ui tokens end */";
const REDUCED_MOTION_KEY = "@media (prefers-reduced-motion: reduce)";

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

const rootScaleVars = (items: RegistryItem[]) =>
  Object.assign({}, ...items.map((item) => item.css?.["@layer base"]?.[":root"] ?? {}));

const reducedMotionVars = (items: RegistryItem[]) =>
  Object.assign({}, ...items.map((item) => item.css?.[REDUCED_MOTION_KEY]?.[":root"] ?? {}));

const declarations = (vars: Record<string, string>, indent = "    ") =>
  Object.entries(vars)
    .map(([name, value]) => `${indent}${name.startsWith("--") ? name : `--${name}`}: ${value};`)
    .join("\n");

export const tokenBlock = (items: RegistryItem[]): string => {
  const colors = colorNames(items);
  const light = mergeColors(items, "light");
  const dark = mergeColors(items, "dark");
  const scales = rootScaleVars(items);
  const reduced = reducedMotionVars(items);
  const theme = colors.map((name) => `  --color-${name}: var(--${name});`).join("\n");
  const reducedSection = Object.keys(reduced).length
    ? `\n\n  ${REDUCED_MOTION_KEY} {\n    :root {\n${declarations(reduced, "      ")}\n    }\n  }`
    : "";

  return `${START}
@theme inline {
${theme}
}

@layer base {
  :root {
${declarations({ ...scales, ...light })}
  }

  .dark,
  [data-theme="dark"] {
${declarations(dark)}
  }${reducedSection}
}
${END}`;
};

const cssPath = (cwd: string) => {
  for (const path of ["src/index.css", "src/app/globals.css", "app/globals.css"]) {
    if (existsSync(join(cwd, path))) return join(cwd, path);
  }
  return join(cwd, existsSync(join(cwd, "app")) ? "app/globals.css" : "src/index.css");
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
