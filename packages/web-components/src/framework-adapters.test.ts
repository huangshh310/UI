// @vitest-environment node
/**
 * 框架适配入口的 SSR 行为规约。
 * 在 Node 中导入适配入口不得触碰 DOM，也不得因 HTMLElement 不存在而崩溃。
 */
import { describe, expect, it } from "vitest";

describe("framework adapter entries", () => {
  it("主入口与五个框架入口都可以在 Node/SSR 环境安全导入", async () => {
    await expect(import("./index.js")).resolves.toBeTruthy();
    await expect(import("./react.js")).resolves.toBeTruthy();
    await expect(import("./vue.js")).resolves.toBeTruthy();
    await expect(import("./svelte.js")).resolves.toBeTruthy();
    await expect(import("./solid.js")).resolves.toBeTruthy();
    await expect(import("./angular.js")).resolves.toBeTruthy();
  });
});
