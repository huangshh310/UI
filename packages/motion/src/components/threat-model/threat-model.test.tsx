import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThreatModel, type ThreatBoundary, type ThreatFlow, type ThreatNode } from "../../index.js";

const NODES: ThreatNode[] = [
  { id: "agent", name: "客服代理", kind: "agent", col: 0, row: 0, tags: ["eu-west-1"] },
  { id: "llm", name: "大模型网关", kind: "service", col: 1, row: 0, tags: ["30 天留存"] },
];

const BOUNDARIES: ThreatBoundary[] = [
  { id: "cloud", label: "自有云环境", nodes: ["agent"] },
  { id: "ext", label: "第三方服务", nodes: ["llm"] },
];

const FLOWS: ThreatFlow[] = [
  {
    id: "f1",
    from: "agent",
    to: "llm",
    label: "对话上下文",
    data: "pii",
    risk: { level: "high", title: "未脱敏 PII 发送至外部模型", fix: "发送前先脱敏邮箱与手机号" },
  },
];

afterEach(cleanup);

describe("ThreatModel", () => {
  it("支持查看节点详情、点击高风险数据流并执行标记修复", () => {
    const onResolve = vi.fn<(id: string) => void>();
    render(
      <ThreatModel
        name="客服代理威胁模型"
        nodes={NODES}
        boundaries={BOUNDARIES}
        flows={FLOWS}
        onResolve={onResolve}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^客服代理.*eu-west-1/ }));
    expect(screen.getByText(/信任边界：自有云环境/)).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /客服代理 到 大模型网关/ }));
    expect(screen.getByText("未脱敏 PII 发送至外部模型")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "标记已修复" }));
    expect(onResolve).toHaveBeenCalledWith("f1");
    expect(screen.getByText(/已标记修复/)).toBeDefined();
  });
});
