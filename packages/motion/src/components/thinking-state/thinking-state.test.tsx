import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ThinkingState, type ThinkingStep } from "../../index.js";

const STEPS: ThinkingStep[] = [
  {
    id: "s1",
    label: "检索团队文档",
    sources: [
      { label: "Slack · 团建频道", href: "https://example.com/slack", badge: "S" },
      { label: "非法协议链接", href: "javascript:alert(1)", badge: "X" },
    ],
    moreSources: [{ label: "Notion · 行程草案", href: "https://example.com/notion", badge: "N" }],
  },
  { id: "s2", label: "比对航班与酒店报价" },
];

afterEach(cleanup);

describe("ThinkingState", () => {
  it("支持展开更多来源、校验外链协议白名单与折叠时间线", () => {
    render(<ThinkingState steps={STEPS} stepMs={0} doneLabel="思考完成" />);

    expect(screen.getByText("思考完成")).toBeDefined();
    expect(screen.getByRole("link", { name: "Slack · 团建频道" })).toBeDefined();
    expect(screen.queryByRole("link", { name: "非法协议链接" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "+1 更多" }));
    expect(screen.getByRole("link", { name: "Notion · 行程草案" })).toBeDefined();

    const toggle = screen.getByRole("button", { name: /已思考/ });
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("比对航班与酒店报价")).toBeNull();
  });
});
