/**
 * 校验仓库根目录的 registry.json 与 registry/ui/* 产物：
 * - 校验顶层元数据与条目名唯一性；
 * - 校验每个源码文件实际存在且 target 严格在 @ui/* 命名空间内；
 * - 校验每条外部 npm 依赖均带精确 SemVer 版本，不允许隐式 latest；
 * - 校验每条 registryDependencies 指向内置 utils 或已存在的同仓组件；
 * - 校验分发样式表包含动效、层级（--ui-z-*）、圆角（--ui-radius-*）与减少动效覆盖。
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REGISTRY_ADDRESS, REGISTRY_JSON, ROOT } from "./registry/constants.mjs";

const EXACT_PKG_SPEC =
  /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*@\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const REQUIRED_ROOT_VARS = ["--ui-duration-normal", "--ui-z-modal", "--ui-radius-xl"];

const fail = (errors) => {
  for (const message of errors) console.error(`✖ ${message}`);
  process.exitCode = 1;
};

const collectNames = (items, errors) => {
  const names = new Set();
  for (const item of items) {
    if (typeof item.name !== "string" || !/^[a-z0-9-]+$/.test(item.name)) {
      errors.push(`非法组件名称：${String(item.name)}`);
      continue;
    }
    if (names.has(item.name)) errors.push(`重复的组件条目：${item.name}`);
    names.add(item.name);
  }
  return names;
};

const validateFiles = (item, errors) => {
  if (!Array.isArray(item.files) || item.files.length === 0) {
    errors.push(`${item.name}: 缺少 files 定义`);
    return;
  }
  for (const file of item.files) {
    if (typeof file.target !== "string" || !file.target.startsWith("@ui/")) {
      errors.push(`${item.name}: 非法 target（必须以 @ui/ 开头）：${String(file.target)}`);
    }
    if (!existsSync(join(ROOT, file.path ?? ""))) {
      errors.push(`${item.name}: 产物文件不存在：${file.path}`);
    }
  }
};

const validateDeps = (item, names, errors) => {
  for (const dep of item.dependencies ?? []) {
    if (typeof dep !== "string" || !EXACT_PKG_SPEC.test(dep)) {
      errors.push(`${item.name}: 依赖缺少精确 SemVer 版本或格式非法：${String(dep)}`);
    }
  }
  const prefix = `${REGISTRY_ADDRESS}/`;
  for (const regDep of item.registryDependencies ?? []) {
    if (regDep === "utils") continue;
    const depName = regDep.startsWith(prefix) ? regDep.slice(prefix.length) : regDep;
    if (!names.has(depName)) {
      errors.push(`${item.name}: 引用了不存在的 registryDependencies：${regDep}`);
    }
  }
};

const validateCss = (item, errors) => {
  const rootCss = item.css?.["@layer base"]?.[":root"] ?? {};
  const reducedCss = item.css?.["@media (prefers-reduced-motion: reduce)"]?.[":root"] ?? {};
  for (const variable of REQUIRED_ROOT_VARS) {
    if (!(variable in rootCss)) errors.push(`${item.name}: css 缺少必需变量 ${variable}`);
  }
  if (!("--ui-duration-normal" in reducedCss)) {
    errors.push(`${item.name}: 缺少 @media (prefers-reduced-motion: reduce) 降级变量`);
  }
};

const main = () => {
  if (!existsSync(REGISTRY_JSON)) {
    fail([`缺少清单文件：${REGISTRY_JSON}`]);
    return;
  }
  const errors = [];
  const registry = JSON.parse(readFileSync(REGISTRY_JSON, "utf8"));
  if (typeof registry.name !== "string" || !registry.name) {
    errors.push("registry.json 缺少有效的 name 字段");
  }
  if (!Array.isArray(registry.items) || registry.items.length === 0) {
    fail([...errors, "registry.json 缺少非空 items 数组"]);
    return;
  }
  const names = collectNames(registry.items, errors);
  for (const item of registry.items) {
    validateFiles(item, errors);
    validateDeps(item, names, errors);
    validateCss(item, errors);
  }
  if (errors.length > 0) {
    fail(errors);
    return;
  }
  console.log(`Registry 校验通过：共 ${registry.items.length} 个条目，全部依赖与产物有效。`);
};

main();
