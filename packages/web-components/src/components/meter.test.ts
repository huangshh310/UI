/** matt-meter 的行为规约：值语义通过原生 meter role 与 aria 值暴露。 */
import { describe, expect, it } from "vitest";
import { MattMeter } from "../index.js";

void MattMeter;

describe("matt-meter", () => {
  it("暴露 meter 语义与当前值范围", () => {
    const element = document.createElement("matt-meter") as MattMeter;
    element.setAttribute("value", "65");
    element.setAttribute("max", "100");
    element.setAttribute("label", "存储用量");
    document.body.append(element);

    const meter = element.shadowRoot?.querySelector('[role="meter"]');
    expect(meter?.getAttribute("aria-valuenow")).toBe("65");
    expect(meter?.getAttribute("aria-valuemax")).toBe("100");
    expect(meter?.getAttribute("aria-label")).toBe("存储用量");
    element.remove();
  });
});
