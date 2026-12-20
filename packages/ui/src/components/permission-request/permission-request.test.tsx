import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PermissionRequest,
  type PermissionDecision,
  type PermissionPreviewItem,
  type PermissionRequestData,
} from "../../index.js";

afterEach(cleanup);

const PREVIEW_ITEMS: PermissionPreviewItem[] = [
  { id: "f1", label: "src/checkout/cart.ts", meta: "+12 −4" },
  { id: "f2", label: "src/checkout/retry.ts", meta: "+28 −0" },
  { id: "f3", label: "tests/checkout.spec.ts", meta: "+15 −9" },
  { id: "f4", label: "package.json", meta: "+1 −1" },
];

const PUSH_DATA: PermissionRequestData = {
  agent: { name: "Coder" },
  action: "推送至 main 分支",
  target: "acme/web",
  risk: "risky",
  reason: "结账测试修复已通过评审与全部 214 项检查。",
  preview: PREVIEW_ITEMS,
};

describe("PermissionRequest", () => {
  it("渲染待审批卡片、预览折叠展开、作用域切换与确认折叠，并支持撤销返回待审批态", () => {
    const decisions: (PermissionDecision | null)[] = [];
    const fixedNow = new Date(2026, 11, 18, 14, 30, 0).getTime();

    render(
      <PermissionRequest
        data={PUSH_DATA}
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
    const onDeny = vi.fn<(d: PermissionDecision) => void>();
    render(
      <PermissionRequest
        surface="classic"
        data={{
          agent: { name: "Billing Agent" },
          action: "退款 $240",
          target: "Stripe · live",
          risk: "destructive",
          reason: "客户订单重复扣款，按工单 #4812 执行原路退款。",
        }}
        onDeny={onDeny}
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
    expect(onDeny).toHaveBeenCalledTimes(1);
    expect(onDeny.mock.calls[0]?.[0].allow).toBe(false);
    expect(screen.getByRole("status").textContent).toContain("已拒绝");
  });

  it("未提供任何动作回调时不渲染审批按钮；限时授权过期后展示重新请求按钮", () => {
    const start = new Date(2026, 11, 18, 10, 0, 0).getTime();
    const until = start + 60 * 60 * 1000;
    const decisions: (PermissionDecision | null)[] = [];

    const { rerender } = render(<PermissionRequest data={PUSH_DATA} />);
    expect(screen.queryByRole("button", { name: /拒绝/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /允许/ })).toBeNull();

    rerender(
      <PermissionRequest
        data={PUSH_DATA}
        decision={{ allow: true, scope: "timed", at: start, until }}
        now={start + 30 * 60 * 1000}
        onDecisionChange={(d) => decisions.push(d)}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("剩余 30 分钟");

    rerender(
      <PermissionRequest
        data={PUSH_DATA}
        decision={{ allow: true, scope: "timed", at: start, until }}
        now={until + 1000}
        onDecisionChange={(d) => decisions.push(d)}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("授权已过期");
    fireEvent.click(screen.getByRole("button", { name: "重新请求" }));
    expect(decisions).toEqual([null]);
  });

  it("支持 adapter 转换、labels / formatDate 覆盖，以及 loading / empty / error 状态与 onRetry", () => {
    interface RawToolApproval {
      actor: string;
      tool: string;
      endpoint: string;
      level: "safe" | "risky" | "destructive";
    }
    const raw: RawToolApproval = {
      actor: "OpsBot",
      tool: "restart-pod",
      endpoint: "k8s-prod",
      level: "risky",
    };
    const onRetry = vi.fn<() => void>();
    const onAllow = vi.fn<(d: PermissionDecision) => void>();

    const { rerender } = render(
      <PermissionRequest
        data={raw}
        adapter={(src: RawToolApproval): PermissionRequestData => ({
          agent: { name: src.actor },
          action: src.tool,
          target: src.endpoint,
          risk: src.level,
        })}
        labels={{ deny: "Decline", allowOnce: "Approve Once", riskRisky: "Caution" }}
        formatDate={() => "14:00 UTC"}
        onAllow={onAllow}
      />,
    );

    expect(screen.getByText("Caution")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Approve Once/ }));
    expect(onAllow).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status").textContent).toContain("14:00 UTC");

    rerender(<PermissionRequest />);
    expect(screen.getByText("暂无待审批请求")).toBeTruthy();

    rerender(<PermissionRequest status="loading" />);
    expect(
      document.querySelector('[data-slot="permission-request"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(<PermissionRequest status="error" error="审批通道断开" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("审批通道断开");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
