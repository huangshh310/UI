/** CLI 参数解析规约。 */
import { describe, expect, it } from "vitest";
import { parseCliArgs } from "../src/cli.js";

describe("parseCliArgs", () => {
  it("解析 add、组件、registry、cwd、overwrite 与 skip-install", () => {
    expect(
      parseCliArgs([
        "add",
        "button",
        "accordion",
        "--registry",
        "/tmp/registry.json",
        "--cwd",
        "/tmp/app",
        "--overwrite",
        "--skip-install",
      ]),
    ).toEqual({
      cwd: "/tmp/app",
      names: ["button", "accordion"],
      registrySource: "/tmp/registry.json",
      skipInstall: true,
      overwrite: true,
    });
  });

  it("默认使用公开 Registry、当前目录且不覆盖已有文件", () => {
    const parsed = parseCliArgs(["add", "button"]);
    expect(parsed.names).toEqual(["button"]);
    expect(parsed.registrySource).toBe("huangshh310/UI");
    expect(parsed.skipInstall).toBe(false);
    expect(parsed.overwrite).toBe(false);
  });
});
