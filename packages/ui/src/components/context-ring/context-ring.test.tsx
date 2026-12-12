/**
 * ContextRing 的行为规约。
 *
 * 注意：主入口 packages/ui/src/index.ts 属共享文件，由集成方统一登记；
 * 本测试从组件目录出口（即 @matt-ui/ui/context-ring 子路径的公开入口）引入。
 * 只覆盖组件自己做出的行为决定；环形弧线渲染细节由展示站端到端测试覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextRing } from "../../index.js";

afterEach(cleanup);

/** 前景弧 circle（strokeDasharray 驱动的那个） */
const arcOf = (container: HTMLElement) => container.querySelector("circle[stroke-dasharray]");

describe("ContextRing 环形表盘", () => {
  it("渲染按钮触发器，可访问名称包含百分比与已用/总量", () => {
    render(<ContextRing value={62000} max={200000} />);

    const trigger = screen.getByRole("button", { name: /上下文用量 31%/ });
    expect(trigger.getAttribute("aria-label")).toContain("62.0K / 200.0K");
  });

  it("用量语义着色：≤75% 主色、>75% 警示、>90% 危险", () => {
    const cases = [
      { ratio: 0.7, klass: "text-primary" },
      { ratio: 0.8, klass: "text-warning" },
      { ratio: 0.95, klass: "text-destructive" },
    ] as const;
    for (const { ratio, klass } of cases) {
      const { container, unmount } = render(<ContextRing value={ratio * 100000} max={100000} />);
      expect(container.querySelector("svg")?.getAttribute("class")).toContain(klass);
      unmount();
    }
  });

  it("空用量不画前景弧（圆头端点会留下假点）", () => {
    const { container } = render(<ContextRing value={0} max={200000} />);
    expect(arcOf(container)).toBeNull();
    // 轨道环仍在
    expect(container.querySelectorAll("circle").length).toBe(1);
  });

  it("超出总量时弧线夹取到满环，但百分比如实展示", () => {
    render(<ContextRing value={210000} max={200000} />);
    expect(screen.getByRole("button", { name: /上下文用量 105%/ })).toBeTruthy();
  });

  it("前景弧带 500ms 级 ease-out 过渡且 reduced-motion 降级", () => {
    const { container } = render(<ContextRing value={50000} max={100000} />);
    const arc = arcOf(container);
    expect(arc?.getAttribute("class")).toContain("transition-[stroke-dashoffset]");
    expect(arc?.getAttribute("class")).toContain("motion-reduce:transition-none");
  });

  it("size 控制 SVG 尺寸", () => {
    const { container } = render(<ContextRing value={1} max={10} size={20} />);
    expect(container.querySelector("svg")?.getAttribute("width")).toBe("20");
  });
});

describe("ContextRing 配速刻度", () => {
  it("paceAt 在环上渲染配速刻度标记", () => {
    const { container } = render(<ContextRing value={50000} max={100000} paceAt={0.45} />);
    expect(container.querySelector('[data-slot="context-ring-pace"]')).not.toBeNull();
  });

  it("不传 paceAt 时不渲染刻度", () => {
    const { container } = render(<ContextRing value={50000} max={100000} />);
    expect(container.querySelector('[data-slot="context-ring-pace"]')).toBeNull();
  });
});

describe("ContextRing 无数据", () => {
  it("value 为 null 时渲染空环与未知文案，不猜测数字", () => {
    render(<ContextRing value={null} max={200000} />);

    // 无数据不渲染可交互触发器，避免弹出空洞的明细
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("img", { name: "上下文用量未知" })).toBeTruthy();
  });

  it("无数据的空环不画前景弧", () => {
    const { container } = render(<ContextRing value={null} max={200000} />);
    expect(arcOf(container)).toBeNull();
  });
});

describe("ContextRing 明细浮层", () => {
  it("点击触发器打开浮层，展示百分比与已用/总量", async () => {
    const user = userEvent.setup();
    render(<ContextRing value={62000} max={200000} />);

    await user.click(screen.getByRole("button", { name: /上下文用量 31%/ }));
    expect(screen.getByText("31%")).toBeTruthy();
    expect(screen.getByText(/62\.0K \/ 200\.0K/)).toBeTruthy();
  });

  it("paceAt 在浮层中给出超前/落后的配速提示", async () => {
    const user = userEvent.setup();
    render(<ContextRing value={124000} max={200000} paceAt={0.45} />);

    await user.click(screen.getByRole("button", { name: /上下文用量/ }));
    expect(screen.getByText(/超前/)).toBeTruthy();
  });

  it("onCompact 存在时浮层提供压缩操作并回调、随后关闭", async () => {
    const user = userEvent.setup();
    const onCompact = vi.fn<() => void>();
    render(<ContextRing value={62000} max={200000} onCompact={onCompact} />);

    await user.click(screen.getByRole("button", { name: /上下文用量 31%/ }));
    await user.click(screen.getByRole("button", { name: "立即压缩" }));
    expect(onCompact).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("立即压缩")).toBeNull();
  });

  it("不传 onCompact 时浮层没有压缩按钮", async () => {
    const user = userEvent.setup();
    render(<ContextRing value={62000} max={200000} />);

    await user.click(screen.getByRole("button", { name: /上下文用量 31%/ }));
    expect(screen.queryByRole("button", { name: "立即压缩" })).toBeNull();
  });

  it("details 插槽渲染自定义明细内容", async () => {
    const user = userEvent.setup();
    render(<ContextRing value={62000} max={200000} details={<p>自动压缩目标 120.0K</p>} />);

    await user.click(screen.getByRole("button", { name: /上下文用量 31%/ }));
    expect(screen.getByText("自动压缩目标 120.0K")).toBeTruthy();
  });
});
