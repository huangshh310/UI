/** MattMeter 的 SSR-first 行为规约。 */
import { afterEach, describe, expect, it } from "vitest";
import { MattMeter } from "../index.js";

void MattMeter;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matt-meter", () => {
  it("接管 light DOM meter 结构并同步 aria 值与填充比例", () => {
    const element = document.createElement("matt-meter");
    element.setAttribute("value", "65");
    element.setAttribute("max", "100");
    element.setAttribute("label", "存储用量");
    element.innerHTML = '<div role="meter"><div data-fill></div></div>';
    document.body.append(element);
    const meter = element.querySelector('[role="meter"]');

    expect(element.shadowRoot).toBeNull();
    expect(meter?.getAttribute("aria-valuenow")).toBe("65");
    expect(meter?.getAttribute("aria-valuemax")).toBe("100");
    expect(meter?.getAttribute("aria-label")).toBe("存储用量");
    expect(element.style.getPropertyValue("--matt-meter-percent")).toBe("65%");
  });

  it("超出范围的 value 会按 min/max 截断", () => {
    const element = document.createElement("matt-meter");
    element.setAttribute("value", "140");
    element.setAttribute("max", "100");
    document.body.append(element);
    expect(element.querySelector('[role="meter"]')?.getAttribute("aria-valuenow")).toBe("100");
    expect(element.style.getPropertyValue("--matt-meter-percent")).toBe("100%");
  });
});
