import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from "../../index.js";

afterEach(cleanup);

interface RenderOptions {
  value?: number;
  defaultValue?: number;
  orientation?: "vertical" | "horizontal";
  steps?: number;
}

const renderTimeline = ({ steps = 4, ...props }: RenderOptions = {}) =>
  render(
    <Timeline {...props}>
      {Array.from({ length: steps }, (_, i) => i + 1).map((step) => (
        <TimelineItem key={step} step={step}>
          <TimelineIndicator />
          <TimelineSeparator />
          <TimelineContent>
            <TimelineTitle>{`步骤 ${step}`}</TimelineTitle>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>,
  );

const getItems = () => screen.getAllByRole("listitem");

describe("Timeline", () => {
  it("使用 ol/li 列表语义渲染时间轴", () => {
    renderTimeline();
    expect(screen.getByRole("list")).toBeTruthy();
    expect(getItems()).toHaveLength(4);
  });

  it("按 value 正确分布 completed / current / pending 状态", () => {
    renderTimeline({ value: 3 });
    const items = getItems();

    const [first, second, third, fourth] = items as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];
    expect(first.hasAttribute("data-completed")).toBe(true);
    expect(second.hasAttribute("data-completed")).toBe(true);
    expect(third.hasAttribute("data-current")).toBe(true);
    expect(fourth.hasAttribute("data-pending")).toBe(true);

    // 状态互斥：current 项不应带 completed/pending 标记
    expect(third.hasAttribute("data-completed")).toBe(false);
    expect(third.hasAttribute("data-pending")).toBe(false);
    expect(first.hasAttribute("data-current")).toBe(false);
  });

  it("value 大于总步数时全部标记 completed", () => {
    renderTimeline({ value: 10 });
    for (const item of getItems()) {
      expect(item.hasAttribute("data-completed")).toBe(true);
    }
  });

  it("value 为 0 时全部标记 pending", () => {
    renderTimeline({ value: 0 });
    for (const item of getItems()) {
      expect(item.hasAttribute("data-pending")).toBe(true);
      expect(item.hasAttribute("data-current")).toBe(false);
      expect(item.hasAttribute("data-completed")).toBe(false);
    }
  });

  it("非受控时默认 value 为 1，首项为 current", () => {
    renderTimeline();
    const [first, second] = getItems() as [HTMLElement, HTMLElement];
    expect(first.hasAttribute("data-current")).toBe(true);
    expect(second.hasAttribute("data-pending")).toBe(true);
  });

  it("defaultValue 控制非受控初始进度", () => {
    renderTimeline({ defaultValue: 2 });
    const [first, second] = getItems() as [HTMLElement, HTMLElement];
    expect(first.hasAttribute("data-completed")).toBe(true);
    expect(second.hasAttribute("data-current")).toBe(true);
  });

  it("受控 value 优先于 defaultValue", () => {
    renderTimeline({ value: 4, defaultValue: 1 });
    const [first, , , fourth] = getItems() as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    expect(fourth.hasAttribute("data-current")).toBe(true);
    expect(first.hasAttribute("data-current")).toBe(false);
  });

  it("展示型语义：li 不携带 tabindex，内容中的链接保持天然可达", () => {
    render(
      <Timeline value={1}>
        <TimelineItem step={1}>
          <TimelineIndicator />
          <TimelineContent>
            <TimelineTitle>
              <a href="https://example.com">查看详情</a>
            </TimelineTitle>
          </TimelineContent>
        </TimelineItem>
      </Timeline>,
    );
    const item = screen.getByRole("listitem");
    expect(item.getAttribute("tabindex")).toBeNull();
    expect(screen.getByRole("link", { name: "查看详情" })).toBeTruthy();
  });

  it("每项渲染分隔连接线，且通过 group-last:hidden 在末项自动隐藏", () => {
    const { container } = renderTimeline({ value: 2 });
    const separators = container.querySelectorAll('[data-slot="timeline-separator"]');
    expect(separators).toHaveLength(4);
    for (const sep of separators) {
      expect(sep.className).toContain("group-last:hidden");
    }
  });

  it("默认 vertical 方向，支持切换 horizontal", () => {
    const { container, rerender } = render(
      <Timeline value={1}>
        <TimelineItem step={1}>
          <TimelineIndicator />
        </TimelineItem>
      </Timeline>,
    );
    const root = container.querySelector('[data-slot="timeline"]');
    expect(root?.getAttribute("data-orientation")).toBe("vertical");

    rerender(
      <Timeline value={1} orientation="horizontal">
        <TimelineItem step={1}>
          <TimelineIndicator />
        </TimelineItem>
      </Timeline>,
    );
    expect(root?.getAttribute("data-orientation")).toBe("horizontal");
  });

  it("completed 项默认渲染对勾图标，pending 项不渲染", () => {
    renderTimeline({ value: 2 });
    const [first, , third] = getItems() as [HTMLElement, HTMLElement, HTMLElement];
    const completedIndicator = first.querySelector('[data-slot="timeline-indicator"]');
    const pendingIndicator = third.querySelector('[data-slot="timeline-indicator"]');
    expect(completedIndicator?.querySelector("svg")).toBeTruthy();
    expect(pendingIndicator?.querySelector("svg")).toBeNull();
  });

  it("indicator 自定义内容优先于默认圆点/对勾", () => {
    render(
      <Timeline value={2}>
        <TimelineItem step={1}>
          <TimelineIndicator>
            <span data-testid="custom-icon">★</span>
          </TimelineIndicator>
          <TimelineContent>
            <TimelineTitle>自定义节点</TimelineTitle>
          </TimelineContent>
        </TimelineItem>
      </Timeline>,
    );
    expect(screen.getByTestId("custom-icon")).toBeTruthy();
    const indicator = screen
      .getByRole("listitem")
      .querySelector('[data-slot="timeline-indicator"]');
    // completed 项本应有对勾 svg，被自定义内容整体覆盖
    expect(indicator?.querySelector("svg")).toBeNull();
  });

  it("支持标题与描述内容区的渲染", () => {
    render(
      <Timeline value={1}>
        <TimelineItem step={1}>
          <TimelineIndicator />
          <TimelineContent>
            <TimelineTitle>已下单</TimelineTitle>
            <TimelineDescription>2026-12-09 10:00</TimelineDescription>
          </TimelineContent>
        </TimelineItem>
      </Timeline>,
    );
    expect(screen.getByText("已下单")).toBeTruthy();
    expect(screen.getByText("2026-12-09 10:00")).toBeTruthy();
  });
});
