import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef, StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PetriNet, type PetriNetData, type PetriPlace, type PetriTransition } from "../../index.js";

const places = [
  { id: "source", label: "待编译", col: 0, row: 0, tokens: 1 },
  { id: "draft", label: "待校对", col: 0, row: 1, tokens: 1 },
  { id: "build", label: "构建产物", col: 2, row: 0 },
  { id: "docs", label: "文档完稿", col: 2, row: 1 },
  { id: "end", label: "已上线", col: 4, row: 0.5, kind: "end" },
] as const satisfies readonly PetriPlace[];

const transitions = [
  {
    id: "compile",
    label: "编译代码",
    col: 1,
    row: 0,
    inputs: ["source"],
    outputs: ["build"],
    agent: { id: "dev", name: "开发助手", color: "teal" },
  },
  { id: "edit", label: "校对", col: 1, row: 1, inputs: ["draft"], outputs: ["docs"] },
  {
    id: "ship",
    label: "签发",
    col: 3,
    row: 0.5,
    inputs: ["build", "docs"],
    outputs: ["end"],
    person: { name: "小陈" },
  },
] as const satisfies readonly PetriTransition[];

const baseData: PetriNetData = { name: "发布", places, transitions };
const run = [["compile", "edit"], "ship"] as const;
const button = (name: string | RegExp) => screen.getByRole("button", { name });

afterEach(cleanup);

describe("PetriNet", () => {
  it("可从键盘检查阻塞的步骤，关闭后返回原步骤；未提供 onFire 时不渲染触发按钮", async () => {
    const ref = createRef<HTMLElement>();
    render(<PetriNet data={baseData} pace={10} loop={false} ref={ref} />);
    expect(ref.current).toBe(screen.getByRole("region", { name: "发布" }));
    const step = button(/小陈.*签发.*0\/2 输入.*等待输入/);
    step.focus();
    await userEvent.keyboard("{Enter}");
    const details = within(await screen.findByRole("dialog"));
    expect(details.getByText("构建产物")).toBeTruthy();
    expect(details.getByText("文档完稿")).toBeTruthy();
    expect(details.getByText("已上线")).toBeTruthy();
    expect(details.queryByRole("button", { name: "批准" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(step);

    // 就绪步骤在未提供 onFire 时也不渲染触发动作按钮
    await userEvent.click(button(/开发助手.*编译代码.*1\/1 输入.*可触发/));
    expect(
      within(await screen.findByRole("dialog")).queryByRole("button", { name: "触发" }),
    ).toBeNull();
  });

  it("手动逐步触发，汇合处等待所有输入，批准后交付令牌", async () => {
    const fired: string[] = [];
    render(<PetriNet data={baseData} pace={10} loop={false} onFire={(id) => fired.push(id)} />);
    await userEvent.click(button(/开发助手.*编译代码.*1\/1 输入.*可触发/));
    await userEvent.click(button("触发"));
    await screen.findByTitle(/构建产物.*1/);
    expect(button(/签发.*等待输入/).textContent).toContain("1/2");
    await userEvent.click(button(/校对.*可触发/));
    await userEvent.click(button("触发"));
    await userEvent.click(await screen.findByRole("button", { name: /签发.*等待审批/ }));
    await userEvent.click(button("批准"));
    await screen.findByTitle(/已上线.*1/);
    expect(screen.getByTitle(/构建产物.*0/)).toBeTruthy();
    expect(screen.getByTitle(/文档完稿.*0/)).toBeTruthy();
    expect(fired).toEqual(["compile", "edit", "ship"]);
  });

  it("自动并行分支都交付后才审批，暂停冻结执行，重置还原库所并回调 onReset", async () => {
    const fired: string[] = [];
    const onReset = vi.fn<() => void>();
    render(
      <StrictMode>
        <PetriNet
          data={{ ...baseData, run }}
          pace={25}
          loop={false}
          onFire={(id) => fired.push(id)}
          onReset={onReset}
        />
      </StrictMode>,
    );
    await waitFor(() => expect(fired).toEqual(["compile", "edit"]));
    fireEvent.click(button("暂停"));
    expect(screen.getByTitle(/待编译.*0/)).toBeTruthy();
    expect(screen.getByTitle(/待校对.*0/)).toBeTruthy();
    expect(button(/签发.*等待输入/)).toBeTruthy();
    fireEvent.click(button("继续"));
    await screen.findByTitle(/已上线.*1/);
    expect(fired).toEqual(["compile", "edit", "ship"]);
    fireEvent.click(button("重置"));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByTitle(/已上线.*0/)).toBeTruthy();
    expect(screen.getByTitle(/待编译.*1/)).toBeTruthy();
    expect(screen.getByTitle(/待校对.*1/)).toBeTruthy();
  });

  it("并行竞争同一枚令牌时只允许一个步骤获得它，补充后另一步才触发", async () => {
    const fired: string[] = [];
    const steps = [
      transitions[0],
      { ...transitions[1], inputs: ["source"] },
      { id: "refill", label: "补充", col: 3, row: 0, inputs: ["build"], outputs: ["source"] },
    ];
    render(
      <PetriNet
        data={{ name: "发布", places, transitions: steps, run: [run[0]] }}
        pace={10}
        loop={false}
        onFire={(id) => fired.push(id)}
      />,
    );
    await screen.findByTitle(/构建产物.*1/);
    expect(fired).toEqual(["compile"]);
    expect(button(/校对.*等待输入/)).toBeTruthy();
    await userEvent.click(button(/补充.*可触发/));
    await userEvent.click(button("触发"));
    await screen.findByTitle(/文档完稿.*1/);
    expect(fired).toEqual(["compile", "refill", "edit"]);
    expect(screen.getByTitle(/待编译.*0/)).toBeTruthy();
  });

  it("同一步骤可以在环路里多次触发，重复输入弧需要足够的令牌", async () => {
    const fired: string[] = [];
    const steps = [
      { ...transitions[0], outputs: ["source", "build"] },
      { ...transitions[2], inputs: ["build", "build"] },
    ];
    render(
      <PetriNet
        data={{ name: "发布", places, transitions: steps, run: ["compile", "compile", "ship"] }}
        pace={10}
        loop={false}
        onFire={(id) => fired.push(id)}
      />,
    );
    await screen.findByTitle(/已上线.*1/);
    expect(fired).toEqual(["compile", "compile", "ship"]);
    expect(screen.getByTitle(/构建产物.*0/)).toBeTruthy();
    expect(screen.getByTitle(/待编译.*1/)).toBeTruthy();
  });

  it("支持 adapter 转换、受控 paused、labels 覆盖以及 loading / empty / error 状态", async () => {
    interface RawPipeline {
      workflow: string;
      nodes: { id: string; text: string; x: number; y: number; count?: number; end?: boolean }[];
      tasks: { id: string; text: string; x: number; y: number; in: string[]; out: string[] }[];
    }
    const raw: RawPipeline = {
      workflow: "CI Pipeline",
      nodes: [
        { id: "p1", text: "Queue", x: 0, y: 0, count: 1 },
        { id: "p2", text: "Done", x: 2, y: 0, end: true },
      ],
      tasks: [{ id: "t1", text: "Build", x: 1, y: 0, in: ["p1"], out: ["p2"] }],
    };
    const onPausedChange = vi.fn<(p: boolean) => void>();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <PetriNet
        data={raw}
        adapter={(src: RawPipeline): PetriNetData => ({
          name: src.workflow,
          places: src.nodes.map((n) => ({
            id: n.id,
            label: n.text,
            col: n.x,
            row: n.y,
            tokens: n.count,
            kind: n.end ? "end" : undefined,
          })),
          transitions: src.tasks.map((t) => ({
            id: t.id,
            label: t.text,
            col: t.x,
            row: t.y,
            inputs: t.in,
            outputs: t.out,
          })),
          run: ["t1"],
        })}
        paused
        onPausedChange={onPausedChange}
        labels={{ play: "Resume", reset: "Restart", tokens: "Tokens" }}
      />,
    );

    expect(screen.getByRole("region", { name: "CI Pipeline" })).toBeTruthy();
    expect(screen.getByText("Tokens")).toBeTruthy();
    fireEvent.click(button("Resume"));
    expect(onPausedChange).toHaveBeenCalledWith(false);

    rerender(<PetriNet title="发布流程" />);
    expect(screen.getByRole("region", { name: "发布流程" })).toBeTruthy();
    expect(screen.getByText("暂无库所或步骤")).toBeTruthy();

    rerender(<PetriNet title="发布流程" status="loading" />);
    expect(document.querySelector('[data-slot="petri-net"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<PetriNet title="发布流程" status="error" error="拓扑加载失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("拓扑加载失败");
    fireEvent.click(button("重试"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
