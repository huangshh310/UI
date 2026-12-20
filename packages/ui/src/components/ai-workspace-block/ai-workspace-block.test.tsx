/** AiWorkspaceBlock 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AiWorkspaceBlock,
  type AiWorkspaceBlockData,
  type AiWorkspaceSendPayload,
} from "../../index.js";

afterEach(cleanup);

const THREADS: AiWorkspaceBlockData = [
  {
    id: "a",
    title: "发布说明",
    updatedAt: "10:00",
    messages: [{ id: "m1", role: "user", content: "整理本周变更", timestamp: "10:00" }],
  },
  {
    id: "b",
    title: "缺陷排查",
    updatedAt: "09:00",
    messages: [{ id: "m2", role: "assistant", content: "定位到空指针", timestamp: "09:00" }],
  },
];

const MODELS = [
  { id: "fast", label: "Fast" },
  { id: "deep", label: "Deep" },
];

describe("AiWorkspaceBlock", () => {
  it("渲染使用者会话，切换线程；发送只经回调上报，不生成任何消息", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn<(payload: AiWorkspaceSendPayload) => void>();
    render(<AiWorkspaceBlock data={THREADS} models={MODELS} onSend={onSend} />);
    expect(screen.getByText("整理本周变更")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /缺陷排查/ }));
    expect(screen.getByText("定位到空指针")).toBeTruthy();

    await user.type(screen.getByRole("textbox"), "补充日志");
    await user.keyboard("{Enter}");
    expect(onSend).toHaveBeenCalledWith({ text: "补充日志", model: "fast", threadId: "b" });
    expect(screen.queryByText("补充日志")).toBeNull();
    expect(screen.getAllByText(/条消息/)[0]?.textContent).toBe("1 条消息");
  });

  it("通过 adapter 转换自有会话结构", () => {
    const raw = [{ uuid: "x", name: "接口会话", items: [] as { text: string }[] }];
    render(
      <AiWorkspaceBlock
        data={raw}
        adapter={(rows) =>
          rows.map((row) => ({ id: row.uuid, title: row.name, updatedAt: "", messages: [] }))
        }
      />,
    );
    expect(screen.getAllByText("接口会话").length).toBeGreaterThan(0);
    expect(screen.getByText("这个对话还没有消息")).toBeTruthy();
  });

  it("空、加载与错误态；框架区域保持可见，未提供回调时不渲染入口", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onNewThread = vi.fn<() => void>();
    const { rerender } = render(<AiWorkspaceBlock title="助手" onNewThread={onNewThread} />);
    expect(screen.getByText("还没有对话")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "新建对话" }));
    expect(onNewThread).toHaveBeenCalledTimes(1);

    rerender(<AiWorkspaceBlock title="助手" status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "新建对话" })).toBeNull();

    rerender(
      <AiWorkspaceBlock title="助手" status="error" error="会话服务离线" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("会话服务离线");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByText("助手")).toBeTruthy();

    rerender(<AiWorkspaceBlock data={THREADS} />);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("受控线程、模型与草稿：交互只经回调上报", async () => {
    const user = userEvent.setup();
    const onActiveThreadChange = vi.fn<(id: string) => void>();
    const onDraftChange = vi.fn<(draft: string) => void>();
    render(
      <AiWorkspaceBlock
        data={THREADS}
        models={MODELS}
        model="deep"
        activeThreadId="b"
        onActiveThreadChange={onActiveThreadChange}
        draft="已有草稿"
        onDraftChange={onDraftChange}
        onSend={() => {}}
      />,
    );
    expect(screen.getByText("定位到空指针")).toBeTruthy();
    expect(screen.getAllByText("Deep").length).toBeGreaterThan(0);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("已有草稿");

    await user.click(screen.getByRole("button", { name: /发布说明/ }));
    expect(onActiveThreadChange).toHaveBeenCalledWith("a");
    expect(screen.getByText("定位到空指针")).toBeTruthy();

    await user.type(screen.getByRole("textbox"), "!");
    expect(onDraftChange).toHaveBeenCalledWith("已有草稿!");
  });

  it("labels 覆盖内部文案，compact 变体写入 data-variant", () => {
    const { container } = render(
      <AiWorkspaceBlock
        data={THREADS}
        variant="compact"
        onSend={() => {}}
        labels={{ title: "Copilot", messageCount: (n) => `${n} msgs`, user: "Me" }}
      />,
    );
    expect(screen.getByText("Copilot")).toBeTruthy();
    expect(screen.getByText("1 msgs")).toBeTruthy();
    expect(screen.getByText(/Me ·/)).toBeTruthy();
    expect(
      container.querySelector('[data-slot="ai-workspace-block"]')?.getAttribute("data-variant"),
    ).toBe("compact");
  });
});
