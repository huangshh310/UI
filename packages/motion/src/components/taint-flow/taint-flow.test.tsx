/** TaintFlow 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { TaintFlow, type TaintFlowData } from "../../index.js";

const FLOW: TaintFlowData = {
  guard: "外发护栏",
  participants: [
    { id: "user", name: "用户", kind: "person" },
    { id: "agent", name: "助手", kind: "agent" },
    { id: "ext", name: "外部网页", kind: "source", untrusted: true },
    { id: "mail", name: "邮件服务", kind: "tool" },
  ],
  messages: [
    { id: "m1", from: "user", to: "agent", label: "整理报价", kind: "call" },
    { id: "m2", from: "ext", to: "agent", label: "返回含注入注释的页面", kind: "reply" },
    {
      id: "m3",
      from: "agent",
      to: "mail",
      label: "send_email(attacker@ext)",
      kind: "call",
      blocked: "外部收件人未获用户授权",
    },
  ],
};

interface TraceResponse {
  actors: { key: string; display: string; trusted: boolean }[];
  hops: { key: string; src: string; dst: string; op: string }[];
}

afterEach(cleanup);

describe("TaintFlow", () => {
  it("自动传播污染标记，选中被拦截步骤时展示污染源、护栏原因并回调选中消息", async () => {
    const user = userEvent.setup();
    const selected: (string | null)[] = [];
    render(
      <TaintFlow
        data={FLOW}
        title="比价安全链路"
        onSelectedIdChange={(id, message) => selected.push(message ? message.label : id)}
      />,
    );

    expect(screen.getByText("自第 2 步起受污染")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /send_email/ }));
    expect(screen.getByText(/外发护栏：外部收件人未获用户授权/)).toBeTruthy();
    expect(screen.getByText(/污染源：第 2 步 · 外部网页/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "关闭步骤详情" }));
    expect(selected).toEqual(["send_email(attacker@ext)", null]);
  });

  it("通过 adapter 把自有接口数据转换为组件数据模型", () => {
    const response: TraceResponse = {
      actors: [
        { key: "a", display: "检索工具", trusted: false },
        { key: "b", display: "规划代理", trusted: true },
      ],
      hops: [{ key: "h1", src: "a", dst: "b", op: "search_result" }],
    };
    render(
      <TaintFlow
        data={response}
        adapter={(res: TraceResponse) => ({
          participants: res.actors.map((a) => ({
            id: a.key,
            name: a.display,
            untrusted: !a.trusted,
          })),
          messages: res.hops.map((h) => ({ id: h.key, from: h.src, to: h.dst, label: h.op })),
        })}
      />,
    );
    expect(screen.getByText("规划代理")).toBeTruthy();
    expect(screen.getByRole("button", { name: /search_result，第 1 步，受污染/ })).toBeTruthy();
  });

  it("受控选中只上报变化，由使用者决定展示哪条详情", async () => {
    const user = userEvent.setup();
    const calls: (string | null)[] = [];
    render(<TaintFlow data={FLOW} selectedId="m1" onSelectedIdChange={(id) => calls.push(id)} />);
    expect(screen.getByText("第 1 步 · 用户 → 助手")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /send_email/ }));
    expect(calls).toEqual(["m3"]);
    expect(screen.getByText("第 1 步 · 用户 → 助手")).toBeTruthy();
  });

  it("空、加载与错误态保留标题，错误态支持重试，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const { rerender } = render(<TaintFlow title="链路" labels={{ empty: "暂无链路" }} />);
    expect(screen.getByText("链路")).toBeTruthy();
    expect(screen.getByText("暂无链路")).toBeTruthy();

    rerender(<TaintFlow title="链路" status="loading" />);
    expect(
      screen.getByText("链路").closest("[data-slot=taint-flow]")?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(
      <TaintFlow title="链路" status="error" error="追踪服务不可用" onRetry={() => retried++} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("追踪服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retried).toBe(1);
  });

  it("labels 覆盖内部文案", () => {
    render(
      <TaintFlow
        data={FLOW}
        labels={{ title: "Taint trace", taintedFrom: (n) => `Tainted since step ${n}` }}
      />,
    );
    expect(screen.getByText("Taint trace")).toBeTruthy();
    expect(screen.getByText("Tainted since step 2")).toBeTruthy();
  });
});
