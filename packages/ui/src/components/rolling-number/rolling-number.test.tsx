import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RollingNumber } from "../../index.js";

afterEach(cleanup);

describe("RollingNumber", () => {
  it("按位数渲染独立的滚动列，每列含 0–9 数字条", () => {
    const { container } = render(<RollingNumber value={128} />);

    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
    const columns = container.querySelectorAll(".overflow-hidden");
    expect(columns.length).toBe(3);
    for (const column of columns) {
      expect(column.firstElementChild?.children.length).toBe(10);
    }
  });

  it("每一位按数字偏移 translateY", () => {
    render(<RollingNumber value={42} />);

    const strips = document.querySelectorAll(".overflow-hidden > span");
    expect(strips[0]?.getAttribute("style")).toContain("translateY(-4em)");
    expect(strips[1]?.getAttribute("style")).toContain("translateY(-2em)");
  });

  it("进位后新增高位列：99 到 100 由两列变三列", () => {
    const { rerender } = render(<RollingNumber value={99} />);
    expect(document.querySelectorAll(".overflow-hidden").length).toBe(2);

    rerender(<RollingNumber value={100} />);
    expect(document.querySelectorAll(".overflow-hidden").length).toBe(3);
  });

  it("小数取整、负值归零，全部列 aria-hidden", () => {
    const { container, rerender } = render(<RollingNumber value={7.9} />);
    expect(document.querySelectorAll(".overflow-hidden").length).toBe(1);
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");

    rerender(<RollingNumber value={-5} />);
    expect(document.querySelectorAll(".overflow-hidden").length).toBe(1);
    expect(document.querySelector(".overflow-hidden > span")?.getAttribute("style")).toContain(
      "translateY(0em)",
    );
  });
});
