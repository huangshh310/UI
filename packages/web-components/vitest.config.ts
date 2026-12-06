/**
 * Web Components 的测试配置。
 * 自定义元素需要真实 DOM 生命周期，使用 jsdom；跨浏览器细节由端到端测试补充。
 */
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    exclude: ["e2e/**", "**/node_modules/**", "dist/**"],
  },
});
