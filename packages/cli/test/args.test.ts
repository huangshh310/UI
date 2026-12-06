/** CLI 参数解析规约。 */
import { describe, expect, it } from "vitest";
import { parseCliArgs } from "../src/cli.js";

describe("parseCliArgs", () => {
  it("解析 add、组件、registry、cwd 与 skip-install", () => {
    expect(
      parseCliArgs([
        "add",
        "button",
        "accordion",
        "--registry",
        "/tmp/registry.json",
        "--cwd",
        "/tmp/app",
        "--skip-install",
      ]),
    ).toEqual({
      cwd: "/tmp/app",
      names: ["button", "accordion"],
      registrySource: "/tmp/registry.json",
      skipInstall: true,
    });
  });

  it("默认使用公开 Registry 与当前目录", () => {
    const parsed = parseCliArgs(["add", "button"]);
    expect(parsed.names).toEqual(["button"]);
    expect(parsed.registrySource).toBe("huangshh310/UI");
    expect(parsed.skipInstall).toBe(false);
  });
});
