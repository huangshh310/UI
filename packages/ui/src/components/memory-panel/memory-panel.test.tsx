import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryPanel, type MemoryPanelItem } from "../../index.js";

afterEach(cleanup);
const memories: MemoryPanelItem[] = [
  { id: "a", category: "偏好", text: "先给结论", source: "对话", date: "10 月 2 日" },
  { id: "b", category: "工作", text: "周五发布", paused: true },
  { id: "c", category: "偏好", text: "使用 React" },
];
const button = (name: string | RegExp) => screen.getByRole("button", { name });

describe("MemoryPanel", () => {
  it("按指定顺序分组，不丢失额外分类，搜索忽略大小写且只匹配正文", async () => {
    const user = userEvent.setup();
    render(<MemoryPanel defaultData={memories} categories={["工作", "学习", "工作"]} />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "工作",
      "偏好",
    ]);
    await user.click(screen.getByRole("radio", { name: /学习/ }));
    expect(screen.getByText("此分类暂无记忆")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /编辑/ })).toBeNull();
    await user.click(button("搜索记忆"));
    await user.keyboard("react");
    expect(button(/编辑.*React/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /周五发布/ })).toBeNull();
    await user.clear(screen.getByRole("textbox"));
    await user.keyboard("对话");
    expect(screen.getByText(/未找到/)).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(button("搜索记忆"));
    expect(screen.getByRole("radio", { name: /全部/, checked: true })).toBeTruthy();
  });

  it("在当前分类新增非空多行记忆，保存后保持分类，重新传入初始值不重置", async () => {
    const user = userEvent.setup();
    const added: MemoryPanelItem[] = [];
    const { rerender } = render(
      <MemoryPanel
        defaultData={memories}
        addedSource="手动"
        formatDate={() => "12-20"}
        onAdd={(item) => added.push(item)}
      />,
    );
    await user.click(screen.getByRole("radio", { name: /工作/ }));
    await user.click(button("新建记忆"));
    await user.keyboard("  {Enter}");
    expect(added).toEqual([]);
    await user.keyboard("交付{Shift>}{Enter}{/Shift}清单{Enter}");
    expect(added[0]).toMatchObject({
      category: "工作",
      text: "交付\n清单",
      source: "手动",
      date: "12-20",
      id: expect.any(String),
    });
    rerender(<MemoryPanel defaultData={[]} />);
    expect(screen.getByRole("radio", { name: /工作/, checked: true })).toBeTruthy();
    expect(button(/编辑.*交付/)).toBeTruthy();
    expect(memories).toHaveLength(3);
  });

  it("关闭使用不删除历史，暂停和编辑互不覆盖，Esc 放弃改写", async () => {
    const user = userEvent.setup();
    const events: unknown[][] = [];
    render(
      <MemoryPanel
        defaultData={memories}
        onEdit={(...args) => events.push(args)}
        onPause={(...args) => events.push(args)}
        onEnabledChange={(v) => events.push([v])}
      />,
    );
    await user.click(screen.getByRole("switch", { checked: true }));
    expect(screen.getByText(/不会删除/)).toBeTruthy();
    await user.click(button(/恢复.*周五/));
    await user.click(button(/编辑.*周五/));
    await user.keyboard("待定{Escape}");
    expect(document.activeElement).toBe(button(/编辑.*周五/));
    await user.click(button(/编辑.*周五/));
    await user.clear(screen.getByRole("textbox"));
    await user.keyboard("周一发布{Enter}");
    expect(button(/暂停.*周一发布/)).toBeTruthy();
    expect(events).toEqual([[false], ["b", false], ["b", "周一发布"]]);
  });

  it("受控列表和总开关以外部数据为准，回调提供完整列表", async () => {
    const user = userEvent.setup();
    const changes: MemoryPanelItem[][] = [];
    const toggles: boolean[] = [];
    const props = {
      onDataChange: (next: MemoryPanelItem[]) => changes.push(next),
      onEnabledChange: (v: boolean) => toggles.push(v),
    };
    const { rerender } = render(<MemoryPanel {...props} data={memories} enabled={false} />);
    await user.click(screen.getByRole("switch"));
    await user.click(button(/暂停.*先给/));
    expect(screen.getByRole("switch", { checked: false })).toBeTruthy();
    expect(button(/暂停.*先给/)).toBeTruthy();
    expect(toggles).toEqual([true]);
    expect(changes[0]).toEqual([{ ...memories[0], paused: true }, ...memories.slice(1)]);
    rerender(<MemoryPanel {...props} data={changes[0]!} enabled />);
    expect(button(/恢复.*先给/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("2 条已暂停");
  });

  it("遗忘后撤销恢复原位和元数据，不覆盖期间的其他编辑", async () => {
    const user = userEvent.setup();
    const forgotten: string[] = [];
    const restored: MemoryPanelItem[] = [];
    let clicks = 0;
    render(
      <MemoryPanel
        defaultData={memories}
        onForget={(id) => forgotten.push(id)}
        onRestore={(m) => restored.push(m)}
        action={{
          label: "导出",
          onClick: () => {
            clicks++;
          },
        }}
      />,
    );
    await user.click(button(/遗忘.*先给/));
    expect(screen.queryByRole("button", { name: "导出" })).toBeNull();
    await user.click(button(/暂停.*React/));
    await user.click(button("撤销"));
    expect(forgotten).toEqual(["a"]);
    expect(restored).toEqual([memories[0]]);
    const group = screen.getByRole("region", { name: /偏好/ });
    expect(within(group).getAllByRole("listitem")[0]?.textContent).toContain("先给结论");
    expect(button(/恢复.*React/)).toBeTruthy();
    await user.click(button("导出"));
    expect(clicks).toBe(1);
  });

  it("连续遗忘只撤销最近一条，零撤销时间直接恢复底部操作", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<MemoryPanel defaultData={memories} />);
    await user.click(button(/遗忘.*先给/));
    await user.click(button(/遗忘.*React/));
    await user.click(button("撤销"));
    expect(button(/编辑.*React/)).toBeTruthy();
    expect(screen.queryByText("先给结论")).toBeNull();
    rerender(<MemoryPanel defaultData={memories} undoFor={0} />);
    await user.click(button(/遗忘.*React/));
    expect(screen.queryByRole("button", { name: "撤销" })).toBeNull();
  });

  it("空列表可直接创建第一条，透传根节点引用并允许分类名与对象属性同名", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLFieldSetElement>();
    render(
      <MemoryPanel
        ref={ref}
        title="个人资料"
        defaultData={[]}
        categories={["constructor", "__proto__"]}
      />,
    );
    expect(screen.getByRole("group", { name: "个人资料" })).toBe(ref.current);
    await user.click(button("新建记忆"));
    await user.click(
      within(screen.getByRole("radiogroup", { name: "新记忆分类" })).getByRole("radio", {
        name: "__proto__",
      }),
    );
    await user.type(screen.getByRole("textbox"), "第一条{Enter}");
    expect(screen.getByRole("heading", { name: "__proto__" })).toBeTruthy();
  });

  it("支持 adapter 转换、loading/empty/error 状态与 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    interface RawFact {
      key: string;
      group: string;
      content: string;
    }
    const raw: RawFact[] = [{ key: "r1", group: "Profile", content: "Prefers concise replies" }];
    const { rerender } = render(
      <MemoryPanel
        title="Assistant Memory"
        data={raw}
        adapter={(list) => list.map((r) => ({ id: r.key, category: r.group, text: r.content }))}
        labels={{ useMemory: "Use memory", newMemory: "Add memory" }}
      />,
    );
    expect(screen.getByText("Prefers concise replies")).toBeTruthy();
    expect(screen.getByRole("switch", { name: "Use memory" })).toBeTruthy();
    expect(button("Add memory")).toBeTruthy();

    rerender(
      <MemoryPanel
        title="Assistant Memory"
        status="loading"
        labels={{ loading: "Loading memories" }}
      />,
    );
    expect(screen.getByText("Loading memories")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Assistant Memory" })).toBeTruthy();

    rerender(
      <MemoryPanel
        title="Assistant Memory"
        status="error"
        error="Sync failed"
        onRetry={onRetry}
        labels={{ retry: "Try again" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("Sync failed");
    await user.click(button("Try again"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
