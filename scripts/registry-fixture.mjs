/**
 * Registry 安装验证：确认组件能通过 matt-ui CLI 装进一个全新的项目并正常工作。
 *
 * 流程：
 *   1. 创建一个最小的 Vite+React+Tailwind 项目；
 *   2. 用 matt-ui CLI 安装 registry.json 中的全部组件；
 *   3. 类型检查并构建该项目；
 *   4. 在真实浏览器里检查按钮的样式与行为。
 *
 * 项目建在系统临时目录，结束后删除。用法：pnpm test:registry
 */
import { execSync, spawn } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { ROOT } from "./registry/constants.mjs";
import { checkInstalledButton } from "./registry/browser-check.mjs";
import { writeConsumerTemplate } from "./registry/template.mjs";

const PORT = 3400;
const WORK = mkdtempSync(join(tmpdir(), "matt-ui-registry-"));
const APP = join(WORK, "app");

/** 执行命令并打印输出；标准输入关闭，CLI 遇到交互式提问会直接失败而不是挂起 */
const run = (command, cwd) => {
  console.log(`\n$ ${command}`);
  execSync(command, { cwd, stdio: ["ignore", "inherit", "inherit"] });
};

/** 结束预览服务。pnpm 的监听进程在子进程组中，必须结束整个进程组。 */
const stopPreview = (server) => {
  try {
    process.kill(-server.pid);
  } catch {
    // 进程组已经不存在，无需处理
  }
};

/** 启动预览服务，等它可以访问 */
const startPreview = async () => {
  const server = spawn(
    "pnpm",
    ["exec", "vite", "preview", "--port", String(PORT), "--strictPort"],
    { cwd: APP, stdio: "ignore", detached: true },
  );
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const ready = await fetch(`http://localhost:${PORT}`).then(
      (response) => response.ok,
      () => false,
    );
    if (ready) return server;
    await sleep(250);
  }
  stopPreview(server);
  throw new Error(`预览服务没有启动，请确认端口 ${PORT} 没有被占用`);
};

const installAllComponents = () => {
  const items = JSON.parse(readFileSync(join(ROOT, "registry.json"), "utf8")).items;
  const names = items.map(({ name }) => name).join(" ");
  const cli = join(ROOT, "packages/cli/dist/index.js");
  run(
    `node "${cli}" add ${names} --registry "${join(ROOT, "registry.json")}" --cwd "${APP}"`,
    ROOT,
  );
};

try {
  writeConsumerTemplate(APP);
  run("pnpm install", APP);
  run("pnpm --filter @matt-ui/cli build", ROOT);
  installAllComponents();

  copyFileSync(join(ROOT, "scripts/registry/fixture-app.tsx.txt"), join(APP, "src/App.tsx"));
  run("pnpm exec tsc --noEmit", APP);
  run("pnpm exec vite build", APP);

  const server = await startPreview();
  try {
    console.log("\n浏览器检查：");
    mkdirSync(join(ROOT, "test-results"), { recursive: true });
    await checkInstalledButton(
      `http://localhost:${PORT}`,
      join(ROOT, "test-results/registry-install.png"),
    );
  } finally {
    stopPreview(server);
  }
  console.log("\nRegistry 安装验证通过。");
} finally {
  rmSync(WORK, { recursive: true, force: true });
}
