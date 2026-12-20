/**
 * DiffTimeline 的行为规约：数据汇总、时间轴刻度、悬停/键盘浏览、受控开合、
 * adapter 转换、加载/空/错误状态、重试与文案覆盖。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiffTimeline, type DiffEdit, type DiffTimelineData } from "../../index.js";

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
  it("渲染代理标题、可见汇总、图表刻度、文件聚合与图例净值", () => {
    render(<DiffTimeline agent={AGENT} context="PR #214" data={{ edits: EDITS }} />);

    expect(screen.getByRole("heading", { name: /Frontend agent/ })).toBeTruthy();
    expect(screen.getByText("· PR #214")).toBeTruthy();
    expect(screen.getByText("+46", { selector: "span" })).toBeTruthy();
    expect(screen.getByText("−14", { selector: "span" })).toBeTruthy();
    expect(screen.getByText("across 3 files")).toBeTruthy();
    expect(screen.getByText("Done · 5 edits in 3:46")).toBeTruthy();
    expect(screen.getByText("Net").parentElement?.textContent).toContain("+32");
    expect(rowsOf()).toHaveLength(3);

    const page = document.querySelector(
      '[data-slot="diff-timeline-file"][data-file="app/page.tsx"]',
    ) as HTMLElement;
    const image = document.querySelector(
      '[data-slot="diff-timeline-file"][data-file="public/hero.png"]',
    ) as HTMLElement;
    expect(barKinds(page)).toEqual(["add", "add", "remove"]);
    expect(barKinds(image)).toEqual(["binary"]);
    expect(image.textContent).toContain("binary");
  });

  it("支持 elapsed 过滤与 live 实时状态播报", () => {
    const { rerender } = render(
      <DiffTimeline agent={AGENT} data={{ edits: EDITS }} elapsed={60} duration={300} live />,
    );

    const header = document.querySelector("header") as HTMLElement;
    expect(within(header).getByText("+20")).toBeTruthy();
    const status = document.querySelector('[data-slot="diff-timeline-status"]') as HTMLElement;
    expect(status.textContent).toBe("Editing app/page.tsx");
    expect(document.querySelector('[data-slot="diff-timeline-cursor"]')).toBeTruthy();
    expect(rowsOf()).toHaveLength(1);

    rerender(<DiffTimeline agent={AGENT} data={{ edits: EDITS }} elapsed={100} />);
    expect(status.textContent).toBe("Done · 2 edits in 1:40");
    expect(document.querySelector('[data-slot="diff-timeline-cursor"]')).toBeNull();
  });

  it("键盘与悬停交互：方向键/Home/End/Esc 与文件行悬停基线标记", async () => {
    const user = userEvent.setup();
    render(<DiffTimeline agent={AGENT} data={{ edits: EDITS }} />);

    const chart = chartOf();
    chart.focus();
    await user.keyboard("{ArrowRight}");
    expect(popoverOf().getAttribute("data-open")).toBe("true");
    expect(popoverOf().textContent).toContain("app/page.tsx");
    await user.keyboard("{End}");
    expect(popoverOf().textContent).toContain("public/hero.png");
    await user.keyboard("{Home}");
    expect(popoverOf().textContent).toContain("0:30");
    await user.keyboard("{Escape}");
    expect(popoverOf().getAttribute("data-open")).toBe("false");

    const hero = document.querySelector(
      '[data-slot="diff-timeline-file"][data-file="components/hero.tsx"]',
    ) as HTMLElement;
    await user.hover(hero);
    expect(hero.getAttribute("data-active")).toBe("true");
    expect(document.querySelectorAll('[data-slot="diff-timeline-baseline-mark"]')).toHaveLength(2);
    await user.unhover(hero);
    expect(document.querySelectorAll('[data-slot="diff-timeline-baseline-mark"]')).toHaveLength(0);
  });

  it("支持受控与非受控 openEdit 状态与回调", async () => {
    const user = userEvent.setup();
    const onOpenEditChange = vi.fn<(index: number | null) => void>();
    const { rerender } = render(
      <DiffTimeline
        agent={AGENT}
        data={{ edits: EDITS }}
        openEdit={1}
        onOpenEditChange={onOpenEditChange}
      />,
    );
    expect(popoverOf().textContent).toContain("components/hero.tsx");
    chartOf().focus();
    await user.keyboard("{ArrowRight}");
    expect(onOpenEditChange).toHaveBeenCalledWith(2);

    rerender(
      <DiffTimeline
        agent={AGENT}
        data={{ edits: EDITS }}
        openEdit={2}
        onOpenEditChange={onOpenEditChange}
      />,
    );
    expect(popoverOf().textContent).toContain("2:30");
    await user.keyboard("{Escape}");
    expect(onOpenEditChange).toHaveBeenLastCalledWith(null);
  });

  it("支持空态、加载态、错误态、重试回调、adapter 转换与 labels/format 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<DiffTimeline agent={AGENT} context="PR #214" />);
    expect(screen.getByRole("heading", { name: /Frontend agent/ })).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    view.rerender(<DiffTimeline agent={AGENT} status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(
      <DiffTimeline agent={AGENT} status="error" error="拉取提交轨迹失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("拉取提交轨迹失败")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    interface RawRun {
      bot: { uid: string; title: string };
      patches: { sec: number; path: string; ins: number; del: number }[];
    }
    const raw: RawRun = {
      bot: { uid: "bot-1", title: "重构代理" },
      patches: [{ sec: 45, path: "src/app.ts", ins: 12, del: 3 }],
    };
    view.rerender(
      <DiffTimeline
        data={raw}
        adapter={(src): DiffTimelineData => ({
          agent: { id: src.bot.uid, name: src.bot.title },
          edits: src.patches.map((p) => ({
            at: p.sec,
            file: p.path,
            added: p.ins,
            removed: p.del,
          })),
        })}
        formatValue={(v) => `${v}行`}
        formatDuration={(s) => `${s}秒`}
        labels={{
          added: "新增",
          removed: "删除",
          net: "净变更",
          acrossFiles: (c) => `共 ${c} 个文件`,
          doneSummary: (c, clock) => `已完成 · ${c} 次编辑 · ${clock}`,
        }}
      />,
    );
    expect(screen.getByRole("heading", { name: /重构代理/ })).toBeTruthy();
    expect(screen.getByText("共 1 个文件")).toBeTruthy();
    expect(screen.getByText("已完成 · 1 次编辑 · 45秒")).toBeTruthy();
    expect(screen.getByText("新增")).toBeTruthy();
    expect(screen.getByText("净变更")).toBeTruthy();
    expect(screen.getAllByText("+12行").length).toBeGreaterThan(0);
  });

  it("maxRows 控制列表视口高度，超出时可键盘聚焦滚动", () => {
    const edits: DiffEdit[] = Array.from({ length: 5 }, (_, i) => ({
      at: i * 30,
      file: `src/file-${i}.ts`,
      added: i + 2,
      removed: 0,
    }));
    const { rerender } = render(<DiffTimeline agent={AGENT} data={{ edits }} maxRows={3} />);
    const list = document.querySelector('[data-slot="diff-timeline-file-list"]') as HTMLElement;
    expect(list.style.height).toBe("90px");
    expect(list.getAttribute("tabindex")).toBe("0");

    rerender(<DiffTimeline agent={AGENT} data={{ edits: edits.slice(0, 2) }} maxRows={3} />);
    expect(list.getAttribute("tabindex")).toBeNull();
  });
});
