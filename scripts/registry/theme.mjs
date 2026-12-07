/**
 * 从 Design Token 的 CSS 中取出需要随组件分发的变量。
 *
 * 通过 Registry 安装的组件运行在使用者自己的主题里，但有两类变量标准消费方主题没有：
 * 本项目独有的语义色，以及组件过渡/层级/圆角用到的 --ui-* 刻度变量（含 prefers-reduced-motion 覆盖）。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  EXTRA_COLOR_TOKENS,
  MOTION_CSS,
  RADIUS_CSS,
  THEMES_DIR,
  Z_INDEX_CSS,
} from "./constants.mjs";

/** 读取一个 CSS 文件中所有的 --ui-* 声明 */
const declarations = (file) =>
  Object.fromEntries(
    [...readFileSync(file, "utf8").matchAll(/--ui-([\w-]+):\s*([^;]+);/g)].map((match) => [
      match[1],
      match[2].trim(),
    ]),
  );

/** 读取指定刻度文件中首次出现的 --ui-* 根声明 */
const rootScaleVars = (file) => {
  const source = readFileSync(file, "utf8");
  const vars = {};
  for (const [, name, value] of source.matchAll(/(--ui-[\w-]+):\s*([^;]+);/g)) {
    vars[name] ??= value.trim();
  }
  return vars;
};

/** 提取 motion.css 中 @media (prefers-reduced-motion: reduce) 内的覆盖变量 */
const reducedMotionVars = (file) => {
  const source = readFileSync(file, "utf8");
  const block = source.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*)\}\s*$/);
  if (!block) return {};
  const vars = {};
  for (const [, name, value] of block[1].matchAll(/(--ui-[\w-]+):\s*([^;]+);/g)) {
    vars[name] = value.trim();
  }
  return vars;
};

/** 某个主题下需要额外分发的语义色 */
const extraColors = (theme) => {
  const all = declarations(join(THEMES_DIR, `${theme}.css`));
  return Object.fromEntries(EXTRA_COLOR_TOKENS.map((token) => [token, all[token]]));
};

/** Registry 条目的 cssVars：matt-ui CLI 会把它们写进使用者的样式表，并注册为 Tailwind 颜色 */
export const themeCssVars = () => ({ light: extraColors("light"), dark: extraColors("dark") });

/**
 * Registry 条目的 css：动效（含 prefers-reduced-motion 降级）、层级与圆角刻度变量。
 */
export const motionCss = () => ({
  "@layer base": {
    ":root": {
      ...rootScaleVars(MOTION_CSS),
      ...rootScaleVars(Z_INDEX_CSS),
      ...rootScaleVars(RADIUS_CSS),
    },
  },
  "@media (prefers-reduced-motion: reduce)": {
    ":root": reducedMotionVars(MOTION_CSS),
  },
});
