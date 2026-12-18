import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  PermissionRequest,
  type PermissionDecision,
  type PermissionPreviewItem,
} from "../../index.js";

afterEach(cleanup);

const PREVIEW_ITEMS: PermissionPreviewItem[] = [
  { id: "f1", label: "src/checkout/cart.ts", meta: "+12 −4" },
  { id: "f2", label: "src/checkout/retry.ts", meta: "+28 −0" },
  { id: "f3", label: "tests/checkout.spec.ts", meta: "+15 −9" },
  { id: "f4", label: "package.json", meta: "+1 −1" },
];

describe("PermissionRequest", () => {
  it("渲染待审批卡片、预览折叠展开、作用域切换与确认折叠，并支持撤销返回待审批态", () => {
    const decisions: (PermissionDecision | null)[] = [];
    const fixedNow = new Date(2026, 11, 18, 14, 30, 0).getTime();

    render(
      <PermissionRequest
        agent={{ name: "Coder" }}
        action="推送至 main 分支"
        target="acme/web"
        risk="risky"
        reason="结账测试修复已通过评审与全部 214 项检查。"
        preview={PREVIEW_ITEMS}
        now={fixedNow}
        onDecisionChange={(d) => decisions.push(d)}
      />,
    );

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("有风险")).toBeTruthy();
    expect(screen.getByText("src/checkout/cart.ts")).toBeTruthy();
    expect(screen.queryByText("package.json")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "展开其余 1 项" }));
    expect(screen.getByText("package.json")).toBeTruthy();
    expect(screen.getByRole("button", { name: "收起" }).getAttribute("aria-expanded")).toBe("true");

    const timedRadio = screen.getByRole("radio", { name: "1 小时" });
    fireEvent.click(timedRadio);
    expect(timedRadio.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: /允许 1 小时/ }));

    expect(decisions).toHaveLength(1);
    expect(decisions[0]?.allow).toBe(true);
    expect(decisions[0]?.scope).toBe("timed");
    expect(screen.getByRole("status").textContent).toContain("已允许 1 小时");

    fireEvent.click(screen.getByRole("button", { name: "撤销" }));
    expect(decisions).toHaveLength(2);
    expect(decisions[1]).toBeNull();
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("破坏性操作自动屏蔽始终允许选项并展示警示提示，同时支持 Esc 拒绝与方向键切换作用域", () => {
    const decisions: (PermissionDecision | null)[] = [];
    render(
      <PermissionRequest
        surface="classic"
        agent={{ name: "Billing Agent" }}
        action="退款 $240"
        target="Stripe · live"
        risk="destructive"
        reason="客户订单重复扣款，按工单 #4812 执行原路退款。"
        onDecisionChange={(d) => decisions.push(d)}
      />,
    );

    expect(screen.getByText("破坏性")).toBeTruthy();
    expect(screen.queryByRole("radio", { name: "始终允许" })).toBeNull();
    expect(screen.getByText("破坏性操作不支持永久允许")).toBeTruthy();

    const onceRadio = screen.getByRole("radio", { name: "仅本次" });
    onceRadio.focus();
    fireEvent.keyDown(onceRadio, { key: "ArrowRight" });
    const timedRadio = screen.getByRole("radio", { name: "1 小时" });
    expect(document.activeElement).toBe(timedRadio);
    expect(timedRadio.getAttribute("aria-checked")).toBe("true");

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(decisions[0]?.allow).toBe(false);
    expect(screen.getByRole("status").textContent).toContain("已拒绝");
  });

  it("限时授权到达截止时间后自动切换为已过期状态并展示重新请求按钮", () => {
    const start = new Date(2026, 11, 18, 10, 0, 0).getTime();
    const until = start + 60 * 60 * 1000;
    const decisions: (PermissionDecision | null)[] = [];

    const { rerender } = render(
      <PermissionRequest
        agent={{ name: "Coder" }}
        action="推送至 main 分支"
        decision={{ allow: true, scope: "timed", at: start, until }}
        now={start + 30 * 60 * 1000}
        onDecisionChange={(d) => decisions.push(d)}
      />,
    );

    expect(screen.getByRole("status").textContent).toContain("剩余 30 分钟");

    rerender(
      <PermissionRequest
        agent={{ name: "Coder" }}
        action="推送至 main 分支"
        decision={{ allow: true, scope: "timed", at: start, until }}
        now={until + 1000}
        onDecisionChange={(d) => decisions.push(d)}
      />,
    );

    expect(screen.getByRole("status").textContent).toContain("授权已过期");
    fireEvent.click(screen.getByRole("button", { name: "重新请求" }));
    expect(decisions).toEqual([null]);
  });
});
