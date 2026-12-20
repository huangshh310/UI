/// <reference types="node" />
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const VALID_KINDS = new Set(["data", "form", "overlay", "control", "effect"]);
const SRC_DIR = import.meta.dirname;
const COMPONENTS_DIR = join(SRC_DIR, "components");

const FORBIDDEN_IMPORT =
  /(?:from\s+|import\s*\(\s*)["'](?:swr|@tanstack\/react-query|react-query|axios|redux|@reduxjs\/toolkit|zustand|jotai|mobx|recoil|valtio)(?:\/[^"']*)?["']/;

const FORBIDDEN_APIS: readonly { name: string; pattern: RegExp }[] = [
  { name: "fetch()", pattern: /\bfetch\s*\(/ },
  { name: "XMLHttpRequest", pattern: /\bXMLHttpRequest\b/ },
  { name: "WebSocket", pattern: /\bWebSocket\b/ },
  { name: "EventSource", pattern: /\bEventSource\b/ },
  { name: "localStorage", pattern: /\blocalStorage\b/ },
  { name: "sessionStorage", pattern: /\bsessionStorage\b/ },
  { name: "indexedDB", pattern: /\bindexedDB\b/ },
  { name: "eval()", pattern: /\beval\s*\(/ },
  { name: "new Function()", pattern: /\bnew\s+Function\s*\(/ },
];

const readCoreComponents = (): string[] => {
  const indexSource = readFileSync(join(SRC_DIR, "index.ts"), "utf8");
  const names = new Set<string>();
  for (const match of indexSource.matchAll(/\.\/components\/([^/"']+)/g)) {
    if (match[1]) names.add(match[1]);
  }
  return [...names];
};

const readMeta = (name: string): Record<string, unknown> => {
  const path = join(COMPONENTS_DIR, name, `${name}.meta.json`);
  return JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
};

const listDeclaredKindComponents = (): string[] =>
  readdirSync(COMPONENTS_DIR).filter((name) => {
    const dir = join(COMPONENTS_DIR, name);
    if (!statSync(dir).isDirectory()) return false;
    const metaPath = join(dir, `${name}.meta.json`);
    if (!existsSync(metaPath)) return false;
    return typeof readMeta(name).kind === "string";
  });

const listSourceFiles = (name: string): string[] => {
  const dir = join(COMPONENTS_DIR, name);
  return readdirSync(dir)
    .filter(
      (file) =>
        (file.endsWith(".ts") || file.endsWith(".tsx")) &&
        !file.includes(".test.") &&
        !file.includes(".stories."),
    )
    .map((file) => join(dir, file));
};

const checkSourceFile = (filePath: string): string[] => {
  const source = readFileSync(filePath, "utf8");
  const issues: string[] = [];
  if (FORBIDDEN_IMPORT.test(source)) {
    issues.push(`${filePath}: 导入了禁止的数据请求或状态管理库`);
  }
  for (const rule of FORBIDDEN_APIS) {
    if (rule.pattern.test(source)) {
      issues.push(`${filePath}: 使用了禁止的运行时 API (${rule.name})`);
    }
  }
  return issues;
};

const CORE_COMPONENTS = readCoreComponents();
const CONTRACT_COMPONENTS = [...new Set([...CORE_COMPONENTS, ...listDeclaredKindComponents()])];

describe("@matt-ui/ui 组件数据与交互契约校验", () => {
  it("主入口全部组件都在 <name>.meta.json 中声明合法的 kind", () => {
    const violations: string[] = [];
    for (const name of CORE_COMPONENTS) {
      const metaPath = join(COMPONENTS_DIR, name, `${name}.meta.json`);
      if (!existsSync(metaPath)) {
        violations.push(`${name}: 缺少 ${name}.meta.json`);
        continue;
      }
      const { kind } = readMeta(name);
      if (typeof kind !== "string" || !VALID_KINDS.has(kind)) {
        violations.push(`${name}: 非法或缺失 kind (${String(kind)})`);
      }
    }
    expect(violations).toEqual([]);
  });

  it("所有 kind=data 组件在类型定义中组合 DataSourceProps 与 DataStatusProps", () => {
    const violations: string[] = [];
    for (const name of CONTRACT_COMPONENTS) {
      const metaPath = join(COMPONENTS_DIR, name, `${name}.meta.json`);
      if (!existsSync(metaPath)) continue;
      if (readMeta(name).kind !== "data") continue;
      const typesPath = join(COMPONENTS_DIR, name, `${name}.types.ts`);
      if (!existsSync(typesPath)) {
        violations.push(`${name}: 缺少 ${name}.types.ts`);
        continue;
      }
      const source = readFileSync(typesPath, "utf8");
      if (!source.includes("DataSourceProps")) {
        violations.push(`${name}: 类型定义未组合 DataSourceProps`);
      }
      if (!source.includes("DataStatusProps")) {
        violations.push(`${name}: 类型定义未组合 DataStatusProps`);
      }
    }
    expect(violations).toEqual([]);
  });

  it("组件源码禁止网络请求、浏览器存储、动态执行及数据/状态库导入", () => {
    const violations = CONTRACT_COMPONENTS.flatMap((name) =>
      listSourceFiles(name).flatMap(checkSourceFile),
    );
    expect(violations).toEqual([]);
  });
});
