import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ComputerUse, type ComputerUseData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: ComputerUseData = {
  agent: {
    id: "studio-browser",
    name: "浏览器智能体",
    model: "视觉模型 v5",
  },
  url: "app.studio.example/setup",
  status: "running",
  cursor: { x: 24, y: 62, click: 1 },
  step: {
    kind: "type",
    label: "输入工作室名称",
    detail: "星云工作室",
  },
  progress: { current: 1, total: 6 },
};

interface ExternalSessionPayload {
  workerId: string;
  workerLabel: string;
  modelName: string;
  pageUrl: string;
  phase: "running" | "done" | "failed";
  pointerX: number;
  pointerY: number;
  actionTitle: string;
  actionHint: string;
  stepNo: number;
  stepCount: number;
}

describe("ComputerUse", () => {
  it("渲染顶栏像素点阵、模型名、运行状态胶囊、地址栏、画布与游标名牌定位", () => {
    const { container } = render(
      <ComputerUse data={SAMPLE_DATA}>
        <div>工作区初始化向导画布</div>
      </ComputerUse>,
    );

    expect(container.querySelector('[data-slot="cpu-pixel-mark"]')).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="cpu-pixel-live"]').length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { level: 3, name: "浏览器智能体" })).toBeTruthy();
    expect(screen.getByText("视觉模型 v5")).toBeTruthy();

    const statusPill = container.querySelector<HTMLOutputElement>('[data-slot="cpu-status-pill"]');
    expect(statusPill?.tagName).toBe("OUTPUT");
    expect(statusPill?.textContent).toContain("运行中");
    expect(statusPill?.getAttribute("data-tone")).toBe("running");

    expect(screen.getByText("app.studio.example/setup")).toBeTruthy();
    expect(screen.getByText("工作区初始化向导画布")).toBeTruthy();

    const cursor = container.querySelector<HTMLElement>('[data-slot="cpu-cursor"]');
    expect(cursor?.style.left).toBe("24%");
    expect(cursor?.style.top).toBe("62%");
    expect(cursor?.getAttribute("data-cursor-state")).toBe("active");

    const badge = container.querySelector<HTMLElement>('[data-slot="cpu-cursor-badge"]');
    expect(badge?.textContent).toBe("浏览器智能体");
    expect(badge?.getAttribute("data-edge-clamped")).toBe("false");

    expect(screen.getByText("1/6")).toBeTruthy();
    expect(screen.getByText("输入工作室名称")).toBeTruthy();
    expect(screen.getByText("星云工作室")).toBeTruthy();
    expect(screen.getByRole("button", { name: "接管屏幕" })).toBeTruthy();
  });

  it("游标靠近右边缘时自动限制名牌最大宽度防止裁剪", () => {
    const { container } = render(
      <ComputerUse data={{ ...SAMPLE_DATA, cursor: { x: 84, y: 40 } }}>
        <div>右侧表单区域</div>
      </ComputerUse>,
    );

    const badge = container.querySelector<HTMLElement>('[data-slot="cpu-cursor-badge"]');
    expect(badge?.getAttribute("data-edge-clamped")).toBe("true");
    expect(badge?.style.maxWidth).toContain("cqw");
  });

  it("点击接管屏幕切换为由你接管与交还智能体且游标降透明，点击交还智能体恢复运行", () => {
    let takeOverCount = 0;
    let handBackCount = 0;
    const { container } = render(
      <ComputerUse
        data={SAMPLE_DATA}
        onTakeOver={() => {
          takeOverCount += 1;
        }}
        onHandBack={() => {
          handBackCount += 1;
        }}
      >
        <input aria-label="工作室名称" defaultValue="星云工作室" />
      </ComputerUse>,
    );

    fireEvent.click(screen.getByRole("button", { name: "接管屏幕" }));

    expect(takeOverCount).toBe(1);
    const statusPill = container.querySelector('[data-slot="cpu-status-pill"]');
    expect(statusPill?.textContent).toContain("由你接管");
    expect(statusPill?.getAttribute("data-tone")).toBe("you");
    expect(screen.getByText("已暂停")).toBeTruthy();
    expect(screen.getByRole("button", { name: "交还智能体" })).toBeTruthy();

    const cursor = container.querySelector('[data-slot="cpu-cursor"]');
    expect(cursor?.getAttribute("data-cursor-state")).toBe("dimmed");
    expect(cursor?.className).toContain("opacity-45");

    const input = screen.getByLabelText<HTMLInputElement>("工作室名称");
    fireEvent.change(input, { target: { value: "极光设计室" } });
    expect(input.value).toBe("极光设计室");

    fireEvent.click(screen.getByRole("button", { name: "交还智能体" }));

    expect(handBackCount).toBe(1);
    expect(statusPill?.textContent).toContain("运行中");
    expect(screen.getByRole("button", { name: "接管屏幕" })).toBeTruthy();
    expect(cursor?.getAttribute("data-cursor-state")).toBe("active");
  });

  it("完成态隐藏接管按钮、游标淡出并展示全部步骤已完成", () => {
    const { container } = render(
      <ComputerUse data={{ ...SAMPLE_DATA, status: "done" }}>
        <div>初始化完成页面</div>
      </ComputerUse>,
    );

    const statusPill = container.querySelector('[data-slot="cpu-status-pill"]');
    expect(statusPill?.textContent).toContain("已完成");
    expect(statusPill?.getAttribute("data-tone")).toBe("done");
    expect(screen.getByText("6/6")).toBeTruthy();
    expect(screen.getByText("全部步骤已完成")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "接管屏幕" })).toBeNull();
    expect(screen.queryByRole("button", { name: "交还智能体" })).toBeNull();

    const cursor = container.querySelector('[data-slot="cpu-cursor"]');
    expect(cursor?.getAttribute("data-cursor-state")).toBe("hidden");
    expect(cursor?.className).toContain("opacity-0");
  });

  it("失败态展示已停止状态胶囊", () => {
    const { container } = render(
      <ComputerUse data={{ ...SAMPLE_DATA, status: "failed" }}>
        <div>目标节点未响应</div>
      </ComputerUse>,
    );

    const statusPill = container.querySelector('[data-slot="cpu-status-pill"]');
    expect(statusPill?.textContent).toContain("已停止");
    expect(statusPill?.getAttribute("data-tone")).toBe("failed");
    expect(container.querySelectorAll('[data-slot="cpu-pixel-live"]')).toHaveLength(0);
  });

  it("支持通过 adapter 映射外部负载，并正确处理加载、空态与错误态重试", () => {
    let retries = 0;
    const payload: ExternalSessionPayload = {
      workerId: "form-pilot",
      workerLabel: "表单巡航智能体",
      modelName: "视觉模型 v5",
      pageUrl: "console.studio.example/onboarding",
      phase: "running",
      pointerX: 42,
      pointerY: 55,
      actionTitle: "选择响应语气",
      actionHint: "简明专业",
      stepNo: 4,
      stepCount: 6,
    };

    const { rerender } = render(
      <ComputerUse
        data={payload}
        adapter={(src) => ({
          agent: { id: src.workerId, name: src.workerLabel, model: src.modelName },
          url: src.pageUrl,
          status: src.phase,
          cursor: { x: src.pointerX, y: src.pointerY },
          step: { kind: "select", label: src.actionTitle, detail: src.actionHint },
          progress: { current: src.stepNo, total: src.stepCount },
        })}
      >
        <div>外部会话视口</div>
      </ComputerUse>,
    );

    expect(screen.getByRole("heading", { level: 3, name: "表单巡航智能体" })).toBeTruthy();
    expect(screen.getByText("console.studio.example/onboarding")).toBeTruthy();
    expect(screen.getByText("4/6")).toBeTruthy();
    expect(screen.getByText("选择响应语气")).toBeTruthy();

    rerender(<ComputerUse />);
    expect(screen.getByText("暂无浏览器智能体会话")).toBeTruthy();

    rerender(<ComputerUse status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <ComputerUse
        status="error"
        error="浏览器控屏连接中断"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("浏览器控屏连接中断");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
