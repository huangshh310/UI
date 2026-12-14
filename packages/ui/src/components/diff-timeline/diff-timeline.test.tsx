/**
 * DiffTimeline 的行为规约。
 *
 * 测试接缝：包的公开入口（../../index.js）。只覆盖组件自己做出的行为决定：
 * 数据汇总与时间轴刻度、悬停/键盘浏览、受控开合、空数据与实时状态；
 * 动画、容器查询与双主题真实像素由展示站的端到端测试覆盖。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DiffTimeline } from "../../index.js";
import type { DiffEdit } from "../../index.js";

afterEach(cleanup);

const AGENT = { id: "frontend", name: "Frontend agent" };

const EDITS: DiffEdit[] = [
  {
    at: 30,
    file: "app/page.tsx",
    added: 20,
    removed: 0,
    diff: [{ type: "add", content: 'import { Hero } from "@/components/hero";' }],
  },
  {
    at: 90,
    file: "components/hero.tsx",
    added: 15,
    removed: 4,
    diff: [
      { type: "remove", content: "const title = oldTitle;" },
      { type: "add", content: "const title = newTitle;" },
    ],
  },
  {
    at: 150,
    file: "app/page.tsx",
    added: 6,
    removed: 10,
    diff: [{ type: "add", content: "export const revalidate = 0;" }],
  },
  {
    at: 180,
    file: "components/hero.tsx",
    added: 5,
    removed: 0,
    diff: [{ type: "add", content: "export const heroReady = true;" }],
  },
  { at: 226, file: "public/hero.png", added: 0, removed: 0 },
];

const popoverOf = () =>
  document.querySelector('[data-slot="diff-timeline-popover"]') as HTMLElement;
const chartOf = () => screen.getByRole("group", { name: /lines added and removed over time/ });
const rowsOf = () => Array.from(document.querySelectorAll('[data-slot="diff-timeline-file"]'));
const barKinds = (row: HTMLElement) =>
  Array.from(row.querySelectorAll('[data-slot="diff-timeline-bar-piece"]')).map((piece) =>
    piece.getAttribute("data-kind"),
  );

describe("DiffTimeline", () => {
  it("渲染代理标题、可见汇总、图表刻度与图例净值", () => {
    render(<DiffTimeline agent={AGENT} context="PR #214" edits={EDITS} />);

    expect(screen.getByRole("heading", { name: /Frontend agent/ })).toBeTruthy();
    expect(screen.getByText("· PR #214")).toBeTruthy();
    expect(screen.getByText("+46", { selector: "span" })).toBeTruthy();
    expect(screen.getByText("−14", { selector: "span" })).toBeTruthy();
    expect(screen.getByText("across 3 files")).toBeTruthy();
    expect(screen.getByText("Done · 5 edits in 3:46")).toBeTruthy();
    expect(screen.getByText("0:00")).toBeTruthy();
    expect(screen.getByText("4:00")).toBeTruthy();
    expect(screen.getByText("Net").parentElement?.textContent).toContain("+32");
    expect(screen.getByRole("list", { name: "Files" })).toBeTruthy();
    expect(rowsOf()).toHaveLength(3);
  });

  it("默认 elapsed 取最后一次编辑时间，提供 elapsed 后隐藏之后的编辑且不回缩比例", () => {
    const { rerender } = render(
      <DiffTimeline agent={AGENT} edits={EDITS} elapsed={60} duration={300} />,
    );

    const header = document.querySelector("header") as HTMLElement;
    expect(within(header).getByText("+20")).toBeTruthy();
    expect(screen.getByText("across 1 file")).toBeTruthy();
    expect(screen.getByText("Done · 1 edit in 1:00")).toBeTruthy();
    expect(rowsOf()).toHaveLength(1);
    expect(screen.queryByText("components/hero.tsx")).toBeNull();
    expect(screen.getByText("5:00")).toBeTruthy();

    rerender(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={226} />);
    expect(rowsOf()).toHaveLength(3);
    expect(screen.getByText("across 3 files")).toBeTruthy();
    expect(screen.getByText("4:00")).toBeTruthy();
  });

  it("按文件聚合可见编辑，绘制增删片段并标记二进制文件", () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);

    const page = document.querySelector(
      '[data-slot="diff-timeline-file"][data-file="app/page.tsx"]',
    ) as HTMLElement;
    const hero = document.querySelector(
      '[data-slot="diff-timeline-file"][data-file="components/hero.tsx"]',
    ) as HTMLElement;
    const image = document.querySelector(
      '[data-slot="diff-timeline-file"][data-file="public/hero.png"]',
    ) as HTMLElement;

    expect(page.textContent).toContain("+26");
    expect(page.textContent).toContain("−10");
    expect(within(hero).getByText("components/")).toBeTruthy();
    expect(within(hero).getByText("hero.tsx")).toBeTruthy();

    expect(barKinds(page)).toEqual(["add", "add", "remove"]);
    expect(barKinds(hero)).toEqual(["add", "remove", "add"]);
    expect(barKinds(image)).toEqual(["binary"]);
    expect(image.textContent).toContain("binary");
  });

  it("键盘逐步浏览编辑：方向键、Home/End 与 Esc", async () => {
    const user = userEvent.setup();
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);

    const chart = chartOf();
    chart.focus();
    await user.keyboard("{ArrowRight}");
    expect(popoverOf().getAttribute("data-open")).toBe("true");
    expect(popoverOf().textContent).toContain("app/page.tsx");
    expect(popoverOf().textContent).toContain("0:30");
    expect(popoverOf().textContent).toContain("Added");
    expect(popoverOf().textContent).toContain("+20");
    expect(popoverOf().textContent).toContain('import { Hero } from "@/components/hero";');

    await user.keyboard("{ArrowRight}");
    expect(popoverOf().textContent).toContain("components/hero.tsx");
    expect(popoverOf().textContent).toContain("1:30");
    expect(popoverOf().textContent).toContain("const title = newTitle;");
    expect(popoverOf().textContent).toContain("35");
    expect(popoverOf().textContent).toContain("+15");
    expect(popoverOf().textContent).toContain("−4");

    await user.keyboard("{End}");
    expect(popoverOf().textContent).toContain("public/hero.png");
    expect(popoverOf().textContent).toContain("3:46");

    await user.keyboard("{ArrowLeft}");
    expect(popoverOf().textContent).toContain("components/hero.tsx");
    expect(popoverOf().textContent).toContain("3:00");

    await user.keyboard("{Home}");
    expect(popoverOf().textContent).toContain("app/page.tsx");
    expect(popoverOf().textContent).toContain("0:30");

    await user.keyboard("{Escape}");
    expect(popoverOf().getAttribute("data-open")).toBe("false");
    expect(popoverOf().textContent).toBe("");
  });

  it("悬停图表打开就近编辑的差异，离开后关闭", async () => {
    const user = userEvent.setup();
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);

    await user.hover(chartOf());
    expect(popoverOf().getAttribute("data-open")).toBe("true");
    expect(popoverOf().tagName).toBe("OUTPUT");
    expect(popoverOf().getAttribute("aria-live")).toBe("polite");
    expect(popoverOf().textContent).toContain("Added");
    expect(popoverOf().textContent).toContain("Removed");

    await user.unhover(chartOf());
    expect(popoverOf().getAttribute("data-open")).toBe("false");
  });

  it("悬停文件行时高亮该行并在图表基线标出它的编辑", async () => {
    const user = userEvent.setup();
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);

    const hero = document.querySelector(
      '[data-slot="diff-timeline-file"][data-file="components/hero.tsx"]',
    ) as HTMLElement;
    const page = document.querySelector(
      '[data-slot="diff-timeline-file"][data-file="app/page.tsx"]',
    ) as HTMLElement;

    await user.hover(hero);
    expect(hero.getAttribute("data-active")).toBe("true");
    expect(page.getAttribute("data-active")).toBe("false");
    expect(document.querySelectorAll('[data-slot="diff-timeline-baseline-mark"]')).toHaveLength(2);

    await user.unhover(hero);
    expect(hero.getAttribute("data-active")).toBe("false");
    expect(document.querySelectorAll('[data-slot="diff-timeline-baseline-mark"]')).toHaveLength(0);
  });

  it("支持受控与非受控的打开编辑状态并回调索引", async () => {
    const user = userEvent.setup();
    const changes: Array<number | null> = [];
    const { rerender } = render(
      <DiffTimeline
        agent={AGENT}
        edits={EDITS}
        openEdit={1}
        onOpenEditChange={(i) => changes.push(i)}
      />,
    );

    expect(popoverOf().textContent).toContain("components/hero.tsx");
    chartOf().focus();
    await user.keyboard("{ArrowRight}");
    expect(changes).toEqual([2]);
    expect(popoverOf().textContent).toContain("components/hero.tsx");

    rerender(
      <DiffTimeline
        agent={AGENT}
        edits={EDITS}
        openEdit={2}
        onOpenEditChange={(i) => changes.push(i)}
      />,
    );
    expect(popoverOf().textContent).toContain("2:30");
    await user.keyboard("{Escape}");
    expect(changes).toEqual([2, null]);

    cleanup();
    const loose: Array<number | null> = [];
    render(
      <DiffTimeline
        agent={AGENT}
        edits={EDITS}
        defaultOpenEdit={1}
        onOpenEditChange={(i) => loose.push(i)}
      />,
    );
    expect(popoverOf().textContent).toContain("components/hero.tsx");
    chartOf().focus();
    await user.keyboard("{ArrowRight}");
    expect(loose).toEqual([2]);
    expect(popoverOf().textContent).toContain("2:30");
    await user.keyboard("{Escape}");
    expect(loose).toEqual([2, null]);
    expect(popoverOf().getAttribute("data-open")).toBe("false");
  });

  it("live 模式播报当前编辑文件、绘制时间游标与端点并随 elapsed 增长", async () => {
    const { rerender } = render(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={60} live />);

    const status = document.querySelector('[data-slot="diff-timeline-status"]') as HTMLElement;
    expect(status.tagName).toBe("OUTPUT");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.textContent).toBe("Editing app/page.tsx");
    expect(document.querySelector('[data-slot="diff-timeline-cursor"]')).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="diff-timeline-end"]')).toHaveLength(3);
    expect(
      document.querySelector('[data-slot="diff-timeline-mark"]')?.getAttribute("data-live"),
    ).toBe("true");

    rerender(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={100} live />);
    expect(status.textContent).toBe("Editing components/hero.tsx");
    expect(screen.getByText("across 2 files")).toBeTruthy();
    expect(rowsOf()).toHaveLength(2);
    expect(screen.getByText("+35", { selector: "span" })).toBeTruthy();

    rerender(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={100} />);
    expect(status.getAttribute("aria-live")).toBe("off");
    expect(status.textContent).toBe("Done · 2 edits in 1:40");
    expect(document.querySelector('[data-slot="diff-timeline-cursor"]')).toBeNull();
  });

  it("空数据时展示空状态、零汇总与固定行高的空列表", () => {
    render(<DiffTimeline agent={AGENT} edits={[]} maxRows={4} />);

    expect(screen.getByText("No edits yet")).toBeTruthy();
    expect(screen.getByText("Waiting for changes")).toBeTruthy();
    expect(screen.getByText("No file changes yet")).toBeTruthy();
    expect(screen.getByText("across 0 files")).toBeTruthy();
    expect(document.querySelector('[data-slot="diff-timeline-status"]')?.textContent).toBe(
      "No edits yet",
    );
    const list = document.querySelector('[data-slot="diff-timeline-file-list"]') as HTMLElement;
    expect(list.style.height).toBe("120px");
    expect(chartOf()).toBeTruthy();
  });

  it("maxRows 控制列表视口高度，超出时成为可键盘聚焦的滚动区", () => {
    const edits: DiffEdit[] = Array.from({ length: 5 }, (_, i) => ({
      at: i * 30,
      file: `src/file-${i}.ts`,
      added: i + 2,
      removed: 0,
    }));
    const { rerender } = render(<DiffTimeline agent={AGENT} edits={edits} maxRows={3} />);
    const list = document.querySelector('[data-slot="diff-timeline-file-list"]') as HTMLElement;
    expect(list.style.height).toBe("90px");
    expect(list.getAttribute("tabindex")).toBe("0");
    expect(rowsOf()).toHaveLength(5);

    rerender(<DiffTimeline agent={AGENT} edits={edits.slice(0, 2)} maxRows={3} />);
    expect(list.getAttribute("tabindex")).toBeNull();
    expect(list.style.height).toBe("90px");
  });
});
