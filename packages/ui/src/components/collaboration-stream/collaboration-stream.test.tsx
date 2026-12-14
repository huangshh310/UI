import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CollaborationStream, type StreamMessage } from "../../index.js";

const agents = [
  { id: "lead", name: "协调员" },
  { id: "dev", name: "开发者" },
];
const messages: StreamMessage[] = [
  { id: "intro", kind: "ask", from: "you", to: "lead", text: "发布新版本" },
  { id: "spawn", kind: "spawn", from: "lead", to: "dev", text: "准备发布" },
  {
    id: "share",
    kind: "share",
    from: "dev",
    to: "lead",
    text: "已构建",
    replyTo: "intro",
    details: {
      facts: [{ label: "状态", value: "成功" }],
      items: [{ label: "归档", detail: "两个文件" }],
    },
  },
];
const props = { agents, messages };
afterEach(cleanup);
describe("CollaborationStream", () => {
  it("筛选保留上下文，键盘选择消息后清除筛选，Esc 收起详情", async () => {
    const user = userEvent.setup();
    const selection: (string | null)[] = [];
    render(<CollaborationStream {...props} live onSelectedChange={(id) => selection.push(id)} />);
    const log = screen.getByRole("log");
    expect(log.getAttribute("aria-live")).toBe("polite");
    const tabs = within(screen.getByRole("toolbar")).getAllByRole("button");
    await user.tab();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(tabs.at(-1));
    expect(tabs.at(-1)?.getAttribute("aria-pressed")).toBe("true");
    expect(log.children[0]?.getAttribute("data-dimmed")).toBe("true");
    await user.tab();
    await user.keyboard("{Home}{ArrowDown}{ArrowDown}{Enter}");
    expect(tabs[0]?.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("成功")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("两个文件")).toBeNull();
    expect(selection).toEqual(["share", null]);
  });
  it("受控选择仅通知调用方，引用跳回原消息", async () => {
    const user = userEvent.setup();
    const selected: (string | null)[] = [];
    const view = render(
      <CollaborationStream
        {...props}
        selected={null}
        onSelectedChange={(id) => selected.push(id)}
      />,
    );
    await user.click(screen.getByText("已构建"));
    expect(selected).toEqual(["share"]);
    expect(screen.queryByText("两个文件")).toBeNull();
    view.rerender(<CollaborationStream {...props} selected="share" />);
    expect(screen.getByText("两个文件")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /查看原消息/ }));
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /你 发给 协调员.*发布新版本/ }),
    );
  });
  it("相邻回复省略引用，广播保留收件人，撤销受控筛选需等待外部更新", async () => {
    const user = userEvent.setup();
    const focus: (string | null)[] = [];
    render(
      <CollaborationStream
        {...props}
        messages={[
          ...messages,
          { id: "last", from: "lead", to: "all", text: "收到", kind: "reply", replyTo: "share" },
        ]}
        focusAgent="dev"
        onFocusAgentChange={(id) => focus.push(id)}
      />,
    );
    expect(screen.getAllByRole("button", { name: /查看原消息/ })).toHaveLength(1);
    const tab = screen.getByRole("button", { name: "开发者" });
    await user.click(tab);
    expect(focus).toEqual([null]);
    expect(tab.getAttribute("aria-pressed")).toBe("true");
    expect(within(screen.getByRole("log")).getByText("所有人")).toBeTruthy();
  });
});
