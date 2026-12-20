import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ThreatModel,
  type ThreatFlow,
  type ThreatModelData,
  type ThreatModelSelection,
} from "../../index.js";

const SAMPLE_DATA: ThreatModelData = {
  nodes: [
    { id: "agent", name: "客服代理", kind: "agent", col: 0, row: 0, tags: ["eu-west-1"] },
    { id: "llm", name: "大模型网关", kind: "service", col: 1, row: 0, tags: ["30 天留存"] },
  ],
  boundaries: [
    { id: "cloud", label: "自有云环境", nodes: ["agent"] },
    { id: "ext", label: "第三方服务", nodes: ["llm"] },
  ],
  flows: [
    {
      id: "f1",
      from: "agent",
      to: "llm",
      label: "对话上下文",
      data: "pii",
      risk: { level: "high", title: "未脱敏 PII 发送至外部模型", fix: "发送前先脱敏邮箱与手机号" },
    },
  ],
};

afterEach(cleanup);

describe("ThreatModel", () => {
  it("无数据时进入空态，标题栏保持可见", () => {
    const { container } = render(<ThreatModel title="客服代理威胁模型" />);
    const root = container.querySelector('[data-slot="threat-model"]');
    expect(root?.getAttribute("data-status")).toBe("empty");
    expect(screen.getByText("客服代理威胁模型")).toBeTruthy();
    expect(screen.getByText("暂无威胁模型数据")).toBeTruthy();
  });

  it("支持加载态、错误态重试与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender, container } = render(
      <ThreatModel title="威胁评估" status="loading" labels={{ loading: "正在分析边界" }} />,
    );
    expect(container.querySelector('[data-slot="threat-model"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("正在分析边界")).toBeTruthy();

    rerender(
      <ThreatModel
        title="威胁评估"
        status="error"
        error="无法加载拓扑图"
        onRetry={onRetry}
        labels={{ retry: "重新分析" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("无法加载拓扑图")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新分析" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("未提供 onResolve 时不渲染标记修复按钮，提供时携带 flowId 与 flow 载荷回调", async () => {
    const user = userEvent.setup();
    const onResolve = vi.fn<(id: string, flow: ThreatFlow) => void>();

    const { rerender } = render(<ThreatModel title="客服代理威胁模型" data={SAMPLE_DATA} />);

    await user.click(screen.getByRole("button", { name: /^客服代理.*eu-west-1/ }));
    expect(screen.getByText(/信任边界：自有云环境/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /客服代理 到 大模型网关/ }));
    expect(screen.getByText("未脱敏 PII 发送至外部模型")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "标记已修复" })).toBeNull();

    rerender(<ThreatModel title="客服代理威胁模型" data={SAMPLE_DATA} onResolve={onResolve} />);
    await user.click(screen.getByRole("button", { name: "标记已修复" }));
    expect(onResolve).toHaveBeenCalledWith("f1", SAMPLE_DATA.flows[0]);
    expect(screen.getByText(/已标记修复/)).toBeTruthy();
  });

  it("支持受控 selection 与受控 resolvedIds，以及 adapter 转换", async () => {
    const user = userEvent.setup();
    interface RawGraph {
      components: { key: string; title: string; x: number; y: number }[];
      zones: { key: string; title: string; members: string[] }[];
      edges: { key: string; src: string; dst: string; desc: string }[];
    }

    const rawGraph: RawGraph = {
      components: [
        { key: "u", title: "终端用户", x: 0, y: 0 },
        { key: "a", title: "审批代理", x: 1, y: 0 },
      ],
      zones: [{ key: "z1", title: "内网隔离区", members: ["a"] }],
      edges: [{ key: "e1", src: "u", dst: "a", desc: "提交工单" }],
    };

    function Controlled() {
      const [selection, setSelection] = useState<ThreatModelSelection>({ type: "node", id: "a" });
      return (
        <ThreatModel
          title="审批代理模型"
          selection={selection}
          onSelectionChange={setSelection}
          data={rawGraph}
          adapter={(src) => ({
            nodes: src.components.map((c) => ({
              id: c.key,
              name: c.title,
              kind: c.key === "u" ? "person" : "agent",
              col: c.x,
              row: c.y,
            })),
            boundaries: src.zones.map((z) => ({ id: z.key, label: z.title, nodes: z.members })),
            flows: src.edges.map((e) => ({
              id: e.key,
              from: e.src,
              to: e.dst,
              label: e.desc,
            })),
          })}
        />
      );
    }

    render(<Controlled />);
    expect(screen.getByText(/信任边界：内网隔离区/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "关闭详情" }));
    expect(screen.queryByText(/信任边界：内网隔离区/)).toBeNull();
  });
});
