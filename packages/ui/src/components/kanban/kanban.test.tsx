import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Kanban } from "../../index.js";
import type { KanbanCardItem, KanbanColumnItem, KanbanMovePayload } from "../../index.js";

afterEach(cleanup);

const COLUMNS: KanbanColumnItem[] = [
  { id: "backlog", title: "待规划" },
  { id: "progress", title: "进行中" },
  { id: "done", title: "已完成" },
];

const ITEMS: KanbanCardItem[] = [
  {
    id: "t-1",
    columnId: "backlog",
    title: "接入认证与会话校验",
    priority: "high",
    assignee: "林砚",
    meta: "5月10日",
  },
  {
    id: "t-2",
    columnId: "progress",
    title: "整理设计系统色彩变量",
    priority: "medium",
    assignee: "周白",
    meta: "5月18日",
  },
];

describe("Kanban", () => {
  it("渲染各列标题、卡片与优先级徽章，并支持键盘方向键跨列流转", async () => {
    const user = userEvent.setup();
    const onMoveItem = vi.fn<(payload: KanbanMovePayload) => void>();

    render(<Kanban columns={COLUMNS} defaultItems={ITEMS} onMoveItem={onMoveItem} />);

    expect(screen.getByText("待规划")).toBeTruthy();
    expect(screen.getByText("进行中")).toBeTruthy();
    expect(screen.getByText("接入认证与会话校验")).toBeTruthy();

    const card = screen.getByLabelText(/接入认证与会话校验/);
    card.focus();
    await user.keyboard("{ArrowRight}");

    expect(onMoveItem).toHaveBeenCalledWith(
      expect.objectContaining({
        cardId: "t-1",
        fromColumnId: "backlog",
        toColumnId: "progress",
      }),
    );
  });

  it("支持拖拽卡片直接投入任意目标列（含跨多列一步到位）", () => {
    const onMoveItem = vi.fn<(payload: KanbanMovePayload) => void>();
    render(<Kanban columns={COLUMNS} defaultItems={ITEMS} onMoveItem={onMoveItem} />);

    const card = screen.getByLabelText(/接入认证与会话校验/);
    const doneCol = document.querySelector('[data-column-id="done"]')!;
    const dataTransfer = {
      data: {} as Record<string, string>,
      effectAllowed: "all",
      dropEffect: "move",
      setData(k: string, v: string) {
        this.data[k] = v;
      },
      getData(k: string) {
        return this.data[k] ?? "";
      },
    };

    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(doneCol, { dataTransfer });
    fireEvent.drop(doneCol, { dataTransfer });

    expect(onMoveItem).toHaveBeenCalledWith(
      expect.objectContaining({
        cardId: "t-1",
        fromColumnId: "backlog",
        toColumnId: "done",
      }),
    );
  });

  it("开启 allowQuickAdd 时支持在列内快速新增卡片", async () => {
    const user = userEvent.setup();
    const onAddItem = vi.fn<(card: KanbanCardItem) => void>();

    render(<Kanban columns={COLUMNS} defaultItems={ITEMS} allowQuickAdd onAddItem={onAddItem} />);

    await user.click(screen.getByRole("button", { name: "在「待规划」添加卡片" }));
    const input = screen.getByLabelText("待规划 新卡片标题");
    await user.type(input, "补充组件单测{enter}");

    expect(screen.getByText("补充组件单测")).toBeTruthy();
    expect(onAddItem).toHaveBeenCalledWith(
      expect.objectContaining({ columnId: "backlog", title: "补充组件单测" }),
    );
  });
});
