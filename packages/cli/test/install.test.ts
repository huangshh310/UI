/** Registry 安装器的行为规约：本地清单、递归依赖、utils 与 Tailwind 4 token。 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { installComponents } from "../src/install.js";

const root = resolve(import.meta.dirname, "../../..");
let work = "";

afterEach(() => {
  if (work) rmSync(work, { recursive: true, force: true });
  work = "";
});

const fixture = () => {
  work = mkdtempSync(join(tmpdir(), "matt-cli-test-"));
  mkdirSync(join(work, "src"), { recursive: true });
  writeFileSync(join(work, "package.json"), JSON.stringify({ name: "fixture", type: "module" }));
  writeFileSync(join(work, "src/index.css"), '@import "tailwindcss";\n');
  return work;
};

describe("installComponents", () => {
  it("安装组件、内置 utils、递归组件依赖与 Tailwind 4 token", async () => {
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
    expect(css).toContain("--ui-duration-normal: 220ms;");
    expect(css).not.toContain("----ui-");
  });

  it("拒绝把组件文件写到项目目录之外", async () => {
    const cwd = fixture();
    const registryDir = mkdtempSync(join(tmpdir(), "matt-cli-evil-registry-"));
    writeFileSync(join(registryDir, "evil.tsx"), "export {};\n");
    writeFileSync(
      join(registryDir, "registry.json"),
      JSON.stringify({
        items: [
          {
            name: "evil",
            files: [{ path: "evil.tsx", target: "../evil.tsx" }],
          },
        ],
      }),
    );

    await expect(
      installComponents({ cwd, names: ["evil"], registrySource: registryDir, skipInstall: true }),
    ).rejects.toThrow("项目目录之外");
    expect(existsSync(join(work, "..", "evil.tsx"))).toBe(false);
    rmSync(registryDir, { recursive: true, force: true });
  });
});
