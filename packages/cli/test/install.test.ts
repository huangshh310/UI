/** Registry 安装器的行为与安全规约：本地清单、路径白名单、防覆盖、精确锁版与 Tailwind 4 token。 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { installComponents, validateDependencySpecs } from "../src/index.js";

const root = resolve(import.meta.dirname, "../../..");
const tempDirs: string[] = [];

const makeTempDir = (prefix: string) => {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
};

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

const fixture = () => {
  const work = makeTempDir("matt-cli-test-");
  mkdirSync(join(work, "src"), { recursive: true });
  writeFileSync(join(work, "package.json"), JSON.stringify({ name: "fixture", type: "module" }));
  writeFileSync(join(work, "src/index.css"), '@import "tailwindcss";\n');
  return work;
};

describe("installComponents", () => {
  it("安装组件、内置 utils、递归组件依赖与完整 Tailwind 4 token（含层级/圆角/减弱动效）", async () => {
    const cwd = fixture();
    await installComponents({
      cwd,
      names: ["button"],
      registrySource: join(root, "registry.json"),
      skipInstall: true,
    });

    expect(existsSync(join(cwd, "src/components/ui/button.tsx"))).toBe(true);
    expect(readFileSync(join(cwd, "src/lib/utils.ts"), "utf8")).toContain("cn");
    const css = readFileSync(join(cwd, "src/index.css"), "utf8");
    expect(css).toContain("--color-signal: var(--signal);");
    expect(css).toContain("--signal:");
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("--ui-duration-normal: 220ms;");
    expect(css).not.toContain("----ui-");
  });

  it("默认保留用户已有 src/lib/utils.ts 与组件文件，仅在 overwrite=true 时覆盖", async () => {
    const cwd = fixture();
    mkdirSync(join(cwd, "src/lib"), { recursive: true });
    mkdirSync(join(cwd, "src/components/ui"), { recursive: true });
    const customUtils = "export const myHelper = () => 42;\n";
    const customButton = "// custom button\n";
    writeFileSync(join(cwd, "src/lib/utils.ts"), customUtils);
    writeFileSync(join(cwd, "src/components/ui/button.tsx"), customButton);

    await installComponents({
      cwd,
      names: ["button"],
      registrySource: join(root, "registry.json"),
      skipInstall: true,
    });

    expect(readFileSync(join(cwd, "src/lib/utils.ts"), "utf8")).toBe(customUtils);
    expect(readFileSync(join(cwd, "src/components/ui/button.tsx"), "utf8")).toBe(customButton);

    await installComponents({
      cwd,
      names: ["button"],
      registrySource: join(root, "registry.json"),
      skipInstall: true,
      overwrite: true,
    });

    expect(readFileSync(join(cwd, "src/lib/utils.ts"), "utf8")).toContain("export function cn");
    expect(readFileSync(join(cwd, "src/components/ui/button.tsx"), "utf8")).not.toBe(customButton);
  });

  it("拒绝把组件文件写到 @ui/* 白名单之外（含 package.json 与 ../ 路径穿越）", async () => {
    const cwd = fixture();
    const registryDir = makeTempDir("matt-cli-evil-registry-");
    writeFileSync(join(registryDir, "evil.tsx"), "export {};\n");
    writeFileSync(
      join(registryDir, "registry.json"),
      JSON.stringify({
        items: [
          {
            name: "escape",
            files: [{ path: "evil.tsx", target: "@ui/../../evil.tsx" }],
          },
          {
            name: "pkg-overwrite",
            files: [{ path: "evil.tsx", target: "package.json" }],
          },
          {
            name: "source-escape",
            files: [{ path: "../outside.tsx", target: "@ui/outside.tsx" }],
          },
          {
            name: "bad-dep",
            dependencies: ["--registry=https://evil.example"],
            files: [{ path: "evil.tsx", target: "@ui/good.tsx" }],
          },
        ],
      }),
    );

    await expect(
      installComponents({ cwd, names: ["escape"], registrySource: registryDir, skipInstall: true }),
    ).rejects.toThrow("目录之外");

    await expect(
      installComponents({
        cwd,
        names: ["pkg-overwrite"],
        registrySource: registryDir,
        skipInstall: true,
      }),
    ).rejects.toThrow("仅允许 @ui/*");

    await expect(
      installComponents({
        cwd,
        names: ["source-escape"],
        registrySource: registryDir,
        skipInstall: true,
      }),
    ).rejects.toThrow("源目录之外");

    await expect(
      installComponents({
        cwd,
        names: ["bad-dep"],
        registrySource: registryDir,
        skipInstall: true,
      }),
    ).rejects.toThrow("非精确版本或非法依赖");
  });

  it("拒绝非 HTTPS 远程地址与非精确 SemVer 依赖说明符", async () => {
    const cwd = fixture();
    await expect(
      installComponents({
        cwd,
        names: ["button"],
        registrySource: "http://evil.example/registry.json",
        skipInstall: true,
      }),
    ).rejects.toThrow("非 HTTPS");

    expect(() =>
      validateDependencySpecs(["clsx@2.1.1", "@ui-sdk/react@0.1.0-beta.13"]),
    ).not.toThrow();
    expect(() => validateDependencySpecs(["clsx"])).toThrow("非精确版本");
    expect(() => validateDependencySpecs(["clsx@^2.1.1"])).toThrow("非精确版本");
  });
});
