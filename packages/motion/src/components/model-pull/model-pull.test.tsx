/** ModelPull 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ModelPull, type PullLayer } from "../../index.js";

afterEach(cleanup);

const LAYERS: PullLayer[] = [
  {
    id: "w1",
    label: "权重分片",
    part: "1 / 3",
    size: 1_600_000_000,
    done: 800_000_000,
    kind: "weights",
  },
  { id: "tok", label: "分词器", size: 7_000_000, done: 7_000_000, kind: "tokenizer" },
];

describe("ModelPull", () => {
  it("渲染拉取阶段进度、速率倒计时以及就绪态运行按钮", async () => {
    const user = userEvent.setup();
    let ran = 0;

    const { rerender } = render(
      <ModelPull
        model={{ name: "Qwen 2.5 Coder 7B" }}
        layers={LAYERS}
        phase="pulling"
        speed={514 * 1024 * 1024}
        eta={7}
      />,
    );

    const card = screen.getByRole("article", { name: "模型拉取进度" });
    expect(within(card).getByText(/拉取中 50%/)).toBeTruthy();
    expect(within(card).getByText("514 MB/s")).toBeTruthy();
    expect(within(card).getByText("剩余 0:07")).toBeTruthy();

    rerender(
      <ModelPull
        model={{ name: "Qwen 2.5 Coder 7B" }}
        layers={LAYERS.map((l) => ({ ...l, done: l.size }))}
        phase="ready"
        onRun={() => {
          ran += 1;
        }}
      />,
    );

    await user.click(within(card).getByRole("button", { name: "运行模型" }));
    expect(ran).toBe(1);
  });
});
