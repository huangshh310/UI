/**
 * Web Components 的浏览器验证配置。
 * 不启动框架应用，直接在 Chromium 中验证自定义元素这一跨框架内核。
 */
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  retries: 0,
  reporter: "list",
});
