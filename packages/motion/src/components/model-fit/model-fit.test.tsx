/** ModelFit 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ModelFit, type FitModel } from "../../index.js";

afterEach(cleanup);

const SAMPLE_MODELS: FitModel[] = [
  { id: "llama8", name: "Llama 3.1", params: 8, sizes: { Q4: 5.4, Q8: 9.1, F16: 16.6 } },
  { id: "qwen14", name: "Qwen 2.5", params: 14, sizes: { Q4: 9.0, Q8: 15.5, F16: 28.6 } },
  { id: "mistral", name: "Mistral Small 3", params: 24, sizes: { Q4: 15.0, Q8: 26.1, F16: 48.6 } },
  { id: "llama70", name: "Llama 3.3", params: 70, sizes: { Q4: 42.6, Q8: 75.0, F16: 141 } },
];

describe("ModelFit", () => {
  it("按默认量化评估适配等级并在切换量化时更新计数与颜色分层", async () => {
    const user = userEvent.setup();
    const changes: string[] = [];

    render(
      <ModelFit
        machine={{ name: "MacBook Pro M3 Max", detail: "36 GB 统一内存", total: 36, free: 28 }}
        models={SAMPLE_MODELS}
        defaultQuant="Q4"
        onQuantChange={(q) => changes.push(q)}
      />,
    );

    const card = screen.getByRole("article", { name: "模型显存适配" });
    expect(within(card).getByText("Q4 下 3 / 4 款可运行")).toBeTruthy();

    const rowsQ4 = card.querySelectorAll('[data-slot="model-fit-item"]');
    expect(rowsQ4[0]?.getAttribute("data-tier")).toBe("fast");
    expect(rowsQ4[3]?.getAttribute("data-tier")).toBe("no");

    await user.click(within(card).getByRole("button", { name: "F16" }));
    expect(changes).toEqual(["F16"]);
    expect(within(card).getByText("F16 下 1 / 4 款可运行")).toBeTruthy();
  });
});
