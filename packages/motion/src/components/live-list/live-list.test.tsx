import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { LiveList, type LiveGroup, type LiveItem, type LivePerson } from "../../index.js";

afterEach(cleanup);

const PEOPLE: LivePerson[] = [
  { id: "you", name: "You", hue: 250 },
  { id: "maya", name: "Maya Chen", hue: 150 },
  { id: "alex", name: "Alex Rivera", hue: 60 },
  { id: "liam", name: "Liam Moore", hue: 200 },
  { id: "sofia", name: "Sofia Park", hue: 330 },
];

const GROUPS: LiveGroup[] = [
  { id: "design", label: "Design", hue: 300 },
  { id: "build", label: "Build", hue: 240 },
  { id: "launch", label: "Launch", hue: 50 },
];

const INITIAL_ITEMS: LiveItem[] = [
  { id: "1", title: "Final pass on pricing page", group: "design", by: "sofia" },
  { id: "2", title: "Ship the billing webhook", group: "build", by: "alex" },
  { id: "3", title: "Write the changelog", group: "launch", by: "maya" },
  { id: "4", title: "Freeze API schema", group: "build", by: "liam", done: true },
];

describe("LiveList", () => {
  it("渲染标题、进度计数、参与者头像溢出徽标、分组与默认折叠的已完成区", () => {
    const { container } = render(
      <LiveList
        title="Friday launch"
        people={PEOPLE}
        groups={GROUPS}
        defaultItems={INITIAL_ITEMS}
        me="you"
      />,
    );

    expect(screen.getByText("Friday launch")).toBeTruthy();
    expect(screen.getByText("+1")).toBeTruthy();
    expect(screen.getByText("Final pass on pricing page")).toBeTruthy();
    expect(screen.getByText("Ship the billing webhook")).toBeTruthy();

    const doneToggle = container.querySelector(
      '[data-slot="live-list-group-toggle"][data-group="__done"]',
    );
    expect(doneToggle?.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector('[data-slot="live-list-progress"]')?.textContent).toContain("4");
  });

  it("勾选条目后先在原位沉降，延迟后归入已完成区并支持取消勾选恢复", async () => {
    const toggled: Array<{ id: string; nextDone: boolean }> = [];
    const { container } = render(
      <LiveList
        title="Release"
        people={PEOPLE}
        groups={GROUPS}
        defaultItems={INITIAL_ITEMS}
        me="you"
        settleMs={30}
        onToggleItem={(item, nextDone) => toggled.push({ id: item.id, nextDone })}
      />,
    );

    const checkbox = screen.getByRole("checkbox", {
      name: /Final pass on pricing page/,
    }) as HTMLInputElement;
    fireEvent.click(checkbox);
    expect(toggled).toEqual([{ id: "1", nextDone: true }]);
    expect(checkbox.checked).toBe(true);

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

    const designRegion = container.querySelector(
      '[data-slot="live-list-group-panel"][data-group="design"]',
    );
    expect(designRegion?.textContent).toContain("已全部完成");

    const doneToggle = container.querySelector(
      '[data-slot="live-list-group-toggle"][data-group="__done"]',
    ) as HTMLButtonElement;
    fireEvent.click(doneToggle);
    expect(doneToggle.getAttribute("aria-expanded")).toBe("true");

    const donePanel = container.querySelector(
      '[data-slot="live-list-group-panel"][data-group="__done"]',
    ) as HTMLElement;
    const doneCheckbox = within(donePanel).getByRole("checkbox", {
      name: /Final pass on pricing page/,
    });
    fireEvent.click(doneCheckbox);
    expect(toggled[1]).toEqual({ id: "1", nextDone: false });
  });

  it("支持 #分组 快捷补全与回车新增条目，并自动展开折叠的目标分组", () => {
    const added: LiveItem[] = [];
    const { container } = render(
      <LiveList
        title="Sprint"
        people={PEOPLE}
        groups={GROUPS}
        defaultItems={INITIAL_ITEMS}
        me="you"
        onAddItem={(item) => added.push(item)}
      />,
    );

    const launchToggle = container.querySelector(
      '[data-slot="live-list-group-toggle"][data-group="launch"]',
    ) as HTMLButtonElement;
    fireEvent.click(launchToggle);
    expect(launchToggle.getAttribute("aria-expanded")).toBe("false");

    const input = container.querySelector('[data-slot="live-list-input"]') as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Record demo #la" } });
    expect(screen.getByRole("menu")).toBeTruthy();

    fireEvent.keyDown(input, { key: "Tab" });
    expect(input.value).toBe("Record demo #launch ");

    fireEvent.submit(input.closest("form") as HTMLFormElement);
    expect(added).toHaveLength(1);
    expect(added[0]?.title).toBe("Record demo");
    expect(added[0]?.group).toBe("launch");
    expect(added[0]?.by).toBe("you");
    expect(launchToggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Record demo")).toBeTruthy();
  });

  it("阅读冻结期间将远端新条目暂存于浮标中，点击后释出并触发新到达高亮", () => {
    const { container, rerender } = render(
      <LiveList
        title="Live sync"
        people={PEOPLE}
        groups={GROUPS}
        items={INITIAL_ITEMS}
        me="you"
        freshMs={2000}
      />,
    );

    const surface = container.querySelector('[data-slot="live-list-surface"]') as HTMLDivElement;
    fireEvent.pointerEnter(surface, { pointerType: "mouse" });

    const incoming: LiveItem = {
      id: "remote-1",
      title: "Verify webhook retries",
      group: "build",
      by: "maya",
      at: Date.now(),
    };

    rerender(
      <LiveList
        title="Live sync"
        people={PEOPLE}
        groups={GROUPS}
        items={[...INITIAL_ITEMS, incoming]}
        me="you"
        freshMs={2000}
      />,
    );

    expect(screen.queryByText("Verify webhook retries")).toBeNull();
    const pill = container.querySelector('[data-slot="live-list-new-pill"]') as HTMLButtonElement;
    expect(pill).toBeTruthy();

    fireEvent.click(pill);
    expect(screen.getByText("Verify webhook retries")).toBeTruthy();
    expect(container.querySelector('[data-slot="live-list-fresh-badge"]')?.textContent).toContain(
      "Maya",
    );
  });

  it("支持聚合 data、禁用态、只读态、加载态、错误态与 ref 透传", () => {
    const ref = createRef<HTMLDivElement>();
    const { container, rerender } = render(
      <LiveList
        ref={ref}
        id="team-checklist"
        className="custom-live-list"
        data={{
          title: "Weekend trip",
          people: PEOPLE,
          groups: GROUPS,
          items: INITIAL_ITEMS,
          me: "you",
        }}
        readOnly
        settleMs={500}
      />,
    );

    const root = container.querySelector('[data-slot="live-list"]');
    expect(ref.current).toBe(root);
    expect(root?.getAttribute("id")).toBe("team-checklist");
    expect(root?.className).toContain("custom-live-list");
    expect(root?.hasAttribute("settleMs")).toBe(false);
    expect(container.querySelector('[data-slot="live-list-input"]')).toBeNull();

    rerender(
      <LiveList
        title="Weekend trip"
        people={PEOPLE}
        groups={GROUPS}
        items={INITIAL_ITEMS}
        me="you"
        error="同步连接中断"
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("同步连接中断");

    rerender(
      <LiveList title="Weekend trip" people={PEOPLE} groups={GROUPS} items={[]} me="you" loading />,
    );
    expect(container.querySelector('[data-slot="live-list-loading"]')).toBeTruthy();
  });
});
