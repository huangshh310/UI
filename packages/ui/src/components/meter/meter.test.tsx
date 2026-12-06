/** Meter 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Meter } from "../../index.js";

afterEach(cleanup);

describe("Meter", () => {
  it("以 meter 角色暴露当前值、范围与标签", () => {
    render(<Meter label="存储用量" value={64} max={100} showValue />);
    const meter = screen.getByRole("meter", { name: "存储用量" });
    expect(meter.getAttribute("aria-valuenow")).toBe("64");
    expect(meter.getAttribute("aria-valuemax")).toBe("100");
    expect(screen.getByText("64%")).toBeTruthy();
  });
});
