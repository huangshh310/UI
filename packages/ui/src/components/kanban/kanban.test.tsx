import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Kanban } from "../../index.js";
import type {
  KanbanAddPayload,
  KanbanCardItem,
  KanbanColumnItem,
  KanbanData,
  KanbanMovePayload,
} from "../../index.js";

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

const BOARD: KanbanData = { columns: COLUMNS, items: ITEMS };

describe("Kanban", () => {
  it("渲染各列标题、卡片与优先级徽章，并支持键盘方向键跨列流转", async () => {
    const user = userEvent.setup();
    const onMoveItem = vi.fn<(payload: KanbanMovePayload) => void>();

    render(<Kanban defaultData={BOARD} onMoveItem={onMoveItem} />);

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
    render(<Kanban defaultData={BOARD} onMoveItem={onMoveItem} />);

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

  it("提供 onAddItem 时渲染快速新建入口，返回的新卡片插入对应列", async () => {
    const user = userEvent.setup();
    const drafts: KanbanAddPayload[] = [];
    const onDataChange = vi.fn<(data: KanbanData) => void>();

    const { rerender } = render(<Kanban defaultData={BOARD} />);
    expect(screen.queryByRole("button", { name: "在「待规划」添加卡片" })).toBeNull();

    rerender(
      <Kanban
        defaultData={BOARD}
        onDataChange={onDataChange}
        onAddItem={(draft) => {
          drafts.push(draft);
          return { id: "t-9", ...draft };
        }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "在「待规划」添加卡片" }));
    await user.type(screen.getByLabelText("待规划 新卡片标题"), "补充组件单测{enter}");

    expect(drafts).toEqual([{ columnId: "backlog", title: "补充组件单测" }]);
    expect(screen.getByText("补充组件单测")).toBeTruthy();
    expect(onDataChange.mock.lastCall?.[0].items.at(-1)).toEqual({
      id: "t-9",
      columnId: "backlog",
      title: "补充组件单测",
    });
  });

  it("受控 data 只经 onDataChange 回传，未写回时保持原位", async () => {
    const user = userEvent.setup();
    const onDataChange = vi.fn<(data: KanbanData) => void>();
    const { rerender } = render(<Kanban data={BOARD} onDataChange={onDataChange} />);

    screen.getByLabelText(/接入认证与会话校验/).focus();
    await user.keyboard("{ArrowRight}");
    const next = onDataChange.mock.lastCall![0];
    expect(next.items.find((item) => item.id === "t-1")?.columnId).toBe("progress");
    const backlog = document.querySelector('[data-column-id="backlog"]')!;
    expect(backlog.textContent).toContain("接入认证与会话校验");

    rerender(<Kanban data={next} onDataChange={onDataChange} />);
    expect(backlog.textContent).not.toContain("接入认证与会话校验");
    expect(backlog.textContent).toContain("暂无卡片");
  });

  it("通过 adapter 把自有接口数据转换为看板数据", () => {
    interface Board {
      stages: { key: string; name: string }[];
      tickets: { key: string; stage: string; subject: string }[];
    }
    const response: Board = {
      stages: [{ key: "open", name: "Open" }],
      tickets: [{ key: "T-1", stage: "open", subject: "Fix login" }],
    };
    render(
      <Kanban
        data={response}
        adapter={(board: Board) => ({
          columns: board.stages.map((stage) => ({ id: stage.key, title: stage.name })),
          items: board.tickets.map((t) => ({ id: t.key, columnId: t.stage, title: t.subject })),
        })}
      />,
    );
    expect(screen.getByText("Open")).toBeTruthy();
    expect(screen.getByText("Fix login")).toBeTruthy();
  });

  it("无列时展示空态，加载与错误态替换看板区域并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<Kanban labels={{ empty: "还没有任何泳道" }} />);
    expect(screen.getByText("还没有任何泳道")).toBeTruthy();
    expect(screen.getByRole("article", { name: "看板" })).toBeTruthy();

    rerender(<Kanban status="loading" data={BOARD} />);
    expect(screen.getByRole("article").getAttribute("aria-busy")).toBe("true");
    expect(screen.queryByText("待规划")).toBeNull();

    rerender(<Kanban status="error" error="看板服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("看板服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 覆盖卡片名称、优先级与列空态文案", () => {
    render(
      <Kanban
        defaultData={{ columns: [...COLUMNS], items: [ITEMS[0]!] }}
        labels={{
          card: (title) => `Card ${title}`,
          priority: { low: "Low", medium: "Med", high: "High", urgent: "Urgent" },
          emptyColumn: "Nothing here",
        }}
      />,
    );
    expect(screen.getByLabelText("Card 接入认证与会话校验")).toBeTruthy();
    expect(screen.getByText("High")).toBeTruthy();
    expect(screen.getAllByText("Nothing here")).toHaveLength(2);
  });
});
