/**
 * TimelineMinimap 的行为规约。
 * 只覆盖组件自己做出的行为决定：导航语义与键盘交互、受控高亮、
 * 鱼眼缩放阶梯、hover/聚焦预览的直写 DOM 行为与 stripMap 注册；
 * 真实的缩放动画与滚动联动由展示站的端到端测试覆盖。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimelineMinimap } from "../../index.js";
import type { TimelineMinimapItem } from "../../index.js";

/** 造一批用户 prompt 条目 */
const makeItems = (count: number): TimelineMinimapItem[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `turn-${i}`,
    preview: `第 ${i + 1} 条用户指令的内容摘要`,
  }));

/** 读取导航内全部 bar 按钮 */
const getBars = (nav: HTMLElement): HTMLButtonElement[] =>
  Array.from(nav.querySelectorAll<HTMLButtonElement>('[data-slot="timeline-minimap-bar"]'));

/** 读取 bar 内的鱼眼刻度条（承载 data-active 与 scale-x 类） */
const getTicks = (nav: HTMLElement): HTMLElement[] =>
  Array.from(nav.querySelectorAll<HTMLElement>('[data-slot="timeline-minimap-tick"]'));

const getPreview = (container: HTMLElement): HTMLElement | null =>
  container.querySelector<HTMLElement>('[data-slot="timeline-minimap-preview"]');

/** 读取刻度条的类名字符串 */
const scaleOf = (tick: HTMLElement | undefined): string => tick?.className ?? "";

/** 重新读取当前导航内的刻度条 */
const ticksAfter = (): HTMLElement[] => getTicks(screen.getByRole("navigation"));

afterEach(cleanup);

describe("TimelineMinimap", () => {
  it("以命名导航地标渲染，每个 item 一根按钮语义的 bar", () => {
    const items = makeItems(4);
    render(<TimelineMinimap items={items} />);
    const nav = screen.getByRole("navigation");
    expect(nav.getAttribute("aria-label")).toBeTruthy();
    const bars = getBars(nav);
    expect(bars).toHaveLength(4);
    expect(bars[0]?.getAttribute("aria-label")).toBe(items[0]?.preview);
  });

  it("同一页面多实例的地标拥有互不相同的可访问名称", () => {
    render(
      <>
        <TimelineMinimap items={makeItems(2)} />
        <TimelineMinimap items={makeItems(2)} />
      </>,
    );
    const names = screen.getAllByRole("navigation").map((el) => el.getAttribute("aria-label"));
    expect(new Set(names).size).toBe(2);
  });

  it("activeId 受控高亮：对应 tick 带 data-active，按钮暴露 aria-current", () => {
    render(<TimelineMinimap items={makeItems(5)} activeId="turn-2" />);
    const nav = screen.getByRole("navigation");
    const ticks = getTicks(nav);
    const actives = ticks.filter((t) => t.getAttribute("data-active") === "true");
    expect(actives).toHaveLength(1);
    const bars = getBars(nav);
    expect(bars[2]?.getAttribute("aria-current")).toBe("location");
    expect(bars[0]?.hasAttribute("aria-current")).toBe(false);
  });

  it("未传 activeId 时回退到 items 中 active 标记的条目", () => {
    const items = makeItems(3).map((item, i) => ({ ...item, active: i === 1 }));
    render(<TimelineMinimap items={items} />);
    const bars = getBars(screen.getByRole("navigation"));
    expect(bars[1]?.getAttribute("aria-current")).toBe("location");
  });

  it("items 变化后 stripMap 按 id 登记 tick 元素，供外部直写 data-active", () => {
    const stripMap = new Map<string, HTMLElement>();
    const { rerender } = render(
      <TimelineMinimap items={makeItems(3)} stripMap={stripMap} activeId="turn-0" />,
    );
    expect(stripMap.size).toBe(3);
    expect(stripMap.get("turn-0")?.getAttribute("data-active")).toBe("true");

    // 外部热路径：滚动联动直写 data-active，不走 React 渲染
    const strip = stripMap.get("turn-1");
    if (!strip) throw new Error("turn-1 未登记");
    strip.dataset.active = "true";
    expect(strip.getAttribute("data-active")).toBe("true");

    rerender(<TimelineMinimap items={makeItems(4)} stripMap={stripMap} />);
    expect(stripMap.size).toBe(4);
  });

  it("点击 bar 触发 onSelect 并传入对应 item 的 id", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string) => void>();
    render(<TimelineMinimap items={makeItems(4)} onSelect={onSelect} />);
    const bars = getBars(screen.getByRole("navigation"));
    if (!bars[2]) throw new Error("缺少第 3 根 bar");
    await user.click(bars[2]);
    expect(onSelect).toHaveBeenCalledWith("turn-2");
  });

  it("roving tabindex：首个 bar 可 Tab 聚焦，其余 bar 移出 Tab 序", () => {
    render(<TimelineMinimap items={makeItems(4)} />);
    const bars = getBars(screen.getByRole("navigation"));
    expect(bars.map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it("箭头键移动焦点并更新 roving tabindex，边界处夹取不循环", async () => {
    const user = userEvent.setup();
    render(<TimelineMinimap items={makeItems(4)} />);
    const bars = getBars(screen.getByRole("navigation"));
    const first = bars[0];
    if (!first) throw new Error("缺少 bar");
    first.focus();
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(bars[1]);
    expect(bars[0]?.tabIndex).toBe(-1);
    expect(bars[1]?.tabIndex).toBe(0);

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(bars[3]);
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(bars[3]);

    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(bars[0]);
  });

  it("键盘 Enter 在聚焦 bar 上触发 onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string) => void>();
    render(<TimelineMinimap items={makeItems(4)} onSelect={onSelect} />);
    const bars = getBars(screen.getByRole("navigation"));
    bars[0]?.focus();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("turn-1");
  });

  it("悬停 bar 时预览浮层直写 DOM 显现，文本为该条目摘要", () => {
    const { container } = render(<TimelineMinimap items={makeItems(3)} />);
    const nav = screen.getByRole("navigation");
    const bars = getBars(nav);
    const preview = getPreview(container);
    expect(preview).toBeTruthy();
    expect(preview?.getAttribute("data-open")).toBe("false");

    fireEvent.pointerOver(bars[1]!, { bubbles: true });
    expect(preview?.getAttribute("data-open")).toBe("true");
    expect(preview?.textContent).toContain("第 2 条用户指令的内容摘要");

    fireEvent.pointerLeave(nav);
    expect(preview?.getAttribute("data-open")).toBe("false");
  });

  it("预览浮层文案缺省时回退为序号化的默认文案", () => {
    const { container } = render(
      <TimelineMinimap
        items={[
          { id: "a", preview: "" },
          { id: "b", preview: "" },
        ]}
      />,
    );
    const bars = getBars(screen.getByRole("navigation"));
    fireEvent.pointerOver(bars[0]!, { bubbles: true });
    expect(getPreview(container)?.textContent).toContain("1");
  });

  it("鱼眼缩放：活动 bar 全宽，邻居按距离阶梯衰减", () => {
    render(<TimelineMinimap items={makeItems(6)} />);
    const nav = screen.getByRole("navigation");
    const bars = getBars(nav);
    const ticks = getTicks(nav);
    fireEvent.pointerOver(bars[2]!, { bubbles: true });
    expect(scaleOf(ticks[2])).toContain("scale-x-100");
    expect(scaleOf(ticks[1])).toContain("scale-x-[0.667]");
    expect(scaleOf(ticks[3])).toContain("scale-x-[0.667]");
    expect(scaleOf(ticks[0])).toContain("scale-x-[0.417]");
    expect(scaleOf(ticks[4])).toContain("scale-x-[0.417]");
    // 距离 ≥3 全部回到静止宽度
    expect(scaleOf(ticks[5])).toContain("scale-x-[0.333]");
  });

  it("无指针悬停时全部 tick 保持静止宽度，键盘聚焦同样触发鱼眼", () => {
    render(<TimelineMinimap items={makeItems(4)} />);
    const nav = screen.getByRole("navigation");
    const bars = getBars(nav);
    const ticks = getTicks(nav);
    expect(ticks.every((t) => t.className.includes("scale-x-[0.333]"))).toBe(true);

    act(() => {
      bars[1]?.focus();
    });
    expect(ticks[1]?.className).toContain("scale-x-100");
    expect(ticks[0]?.className).toContain("scale-x-[0.667]");
  });

  it("鱼眼缩放类随 React 重渲染不丢失（直写 DOM 不被覆盖）", () => {
    const items = makeItems(3);
    const { rerender } = render(<TimelineMinimap items={items} />);
    const bars = getBars(screen.getByRole("navigation"));
    fireEvent.pointerOver(bars[0]!, { bubbles: true });

    expect(ticksAfter()[0]?.className).toContain("scale-x-100");
    rerender(<TimelineMinimap items={items} activeId="turn-1" />);
    expect(ticksAfter()[0]?.className).toContain("scale-x-100");
  });

  it("空 items 不渲染任何 bar，但保留导航容器", () => {
    render(<TimelineMinimap items={[]} />);
    const nav = screen.getByRole("navigation");
    expect(getBars(nav)).toHaveLength(0);
  });

  it("减弱动效与过渡时长遵循设计阶梯：tick 使用令牌化过渡类", () => {
    render(<TimelineMinimap items={makeItems(2)} />);
    const tick = getTicks(screen.getByRole("navigation"))[0];
    expect(tick?.className).toContain("duration-(--ui-duration-fast)");
    expect(tick?.className).toContain("motion-reduce:transition-none");
  });
});
