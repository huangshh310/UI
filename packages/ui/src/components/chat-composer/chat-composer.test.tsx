import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ChatComposer,
  type ChatComposerApp,
  type ChatComposerModel,
  type ChatComposerSendDetails,
  type ChatComposerTool,
} from "../../index.js";

afterEach(cleanup);

const MODELS: ChatComposerModel[] = [
  { id: "auto", name: "Auto" },
  { id: "fable", name: "Fable 5.1" },
  { id: "opus", name: "Opus 5.5" },
];

const APPS: ChatComposerApp[] = [
  { id: "mail", name: "Mail" },
  { id: "chat", name: "TeamChat" },
  { id: "tasks", name: "Tasks" },
];

const FOLDERS = ["Q3 Campaign", "Research"];

const TOOLS: ChatComposerTool[] = [
  { id: "files", name: "文件和文件夹", group: "添加" },
  { id: "draw", name: "绘图", description: "绘制草图" },
];

describe("ChatComposer", () => {
  it("输入文本后 Enter 发送并携带模型、文件夹与应用信息", async () => {
    const user = userEvent.setup();
    const sent: [string, ChatComposerSendDetails][] = [];
    render(
      <ChatComposer
        models={MODELS}
        apps={APPS}
        defaultConnectedApps={["mail"]}
        folders={FOLDERS}
        onSend={(m, d) => sent.push([m, d])}
      />,
    );
    const field = screen.getByRole("textbox", { name: "消息" });
    await user.type(field, "汇总本周进展{Enter}");
    expect(sent.length).toBe(1);
    expect(sent[0]![0]).toBe("汇总本周进展");
    expect(sent[0]![1].model).toBe("auto");
    expect(sent[0]![1].apps).toEqual(["mail"]);
    expect((field as HTMLTextAreaElement).value).toBe("");
  });

  it("模型选择器支持键盘导航并回调选择", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(<ChatComposer models={MODELS} onModelChange={(m) => picked.push(m.id)} />);
    await user.click(screen.getByRole("button", { name: /Auto/ }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("listbox")));
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await waitFor(() => expect(picked).toEqual(["opus"]));
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("button", { name: /Opus 5\.5/ })).toBeTruthy();
  });

  it("文件夹选择后显示名称，再次选择同一文件夹会离开", async () => {
    const user = userEvent.setup();
    const changes: (string | null)[] = [];
    render(<ChatComposer folders={FOLDERS} onFolderChange={(f) => changes.push(f)} />);
    await user.click(screen.getByRole("button", { name: /在文件夹中工作/ }));
    await user.click(await screen.findByRole("option", { name: "Research" }));
    expect(changes).toEqual(["Research"]);
    expect(screen.getByRole("button", { name: /Research/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Research/ }));
    await user.click(await screen.findByRole("option", { name: "Research" }));
    expect(changes).toEqual(["Research", null]);
    expect(screen.getByRole("button", { name: /在文件夹中工作/ })).toBeTruthy();
  });

  it("连接应用菜单切换选中状态并回调完整列表", async () => {
    const user = userEvent.setup();
    const calls: string[][] = [];
    render(
      <ChatComposer
        apps={APPS}
        defaultConnectedApps={["mail"]}
        onConnectedAppsChange={(c) => calls.push(c)}
      />,
    );
    await user.click(screen.getByRole("button", { name: /连接应用/ }));
    const chat = await screen.findByRole("menuitemcheckbox", { name: /TeamChat/ });
    await user.click(chat);
    expect(calls).toEqual([["mail", "chat"]]);
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Mail/ }));
    expect(calls[1]).toEqual(["chat"]);
  });

  it("语音录入逐字出现，使用录音插入文本，Esc 放弃", async () => {
    const user = userEvent.setup();
    const sent: string[] = [];
    render(
      <ChatComposer dictation="hello world" onSend={(m, d) => sent.push(`${d.source} ${m}`)} />,
    );
    await user.click(screen.getByRole("button", { name: "语音输入" }));
    expect(screen.getByRole("button", { name: "使用录音" })).toBeTruthy();
    await waitFor(() => expect(screen.getByText("world")).toBeTruthy(), { timeout: 1500 });
    await user.click(screen.getByRole("button", { name: "使用录音" }));
    expect((screen.getByRole("textbox", { name: "消息" }) as HTMLTextAreaElement).value).toBe(
      "hello world",
    );
    await user.click(screen.getByRole("button", { name: "语音输入" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "使用录音" })).toBeNull();
    await user.keyboard("{Enter}");
    expect(sent).toEqual(["voice hello world"]);
  });

  it("请求批准触发回调，approvalLoading 控制 aria-busy", async () => {
    const user = userEvent.setup();
    const onRequestApproval = vi.fn<() => void>();
    const view = render(
      <ChatComposer approvalLoading={false} onRequestApproval={onRequestApproval} />,
    );
    const button = screen.getByRole("button", { name: "请求批准" });
    await user.click(button);
    expect(onRequestApproval).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-busy")).toBeNull();

    view.rerender(<ChatComposer approvalLoading onRequestApproval={onRequestApproval} />);
    expect(button.getAttribute("aria-busy")).toBe("true");
  });

  it("空白消息禁用发送，Shift+Enter 换行不发送，未提供 dictation 不显示语音按钮", async () => {
    const user = userEvent.setup();
    const sent: string[] = [];
    render(<ChatComposer onSend={(m) => sent.push(m)} />);
    expect(screen.queryByRole("button", { name: "语音输入" })).toBeNull();
    const button = screen.getByRole("button", { name: "发送消息" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    const field = screen.getByRole("textbox", { name: "消息" });
    await user.type(field, "a{Shift>}{Enter}{/Shift}b{Enter}");
    expect(sent).toEqual(["a\nb"]);
  });

  it("支持 disabled、readOnly、required、error、tools/onAttach 与 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onAttach = vi.fn<(toolId: string) => void>();
    const view = render(
      <ChatComposer
        tools={TOOLS}
        onAttach={onAttach}
        required
        error="内容超出上限"
        labels={{ message: "Prompt", send: "Submit", add: "Attach" }}
      />,
    );
    const field = screen.getByRole("textbox", { name: "Prompt" });
    expect(field.getAttribute("aria-required")).toBe("true");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("内容超出上限");

    await user.click(screen.getByRole("button", { name: "Attach" }));
    await user.click(await screen.findByRole("menuitem", { name: /绘图/ }));
    expect(onAttach).toHaveBeenCalledWith("draw");

    view.rerender(<ChatComposer disabled value="已锁定" />);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "发送消息" }) as HTMLButtonElement).disabled).toBe(
      true,
    );

    view.rerender(<ChatComposer readOnly value="只读内容" />);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).readOnly).toBe(true);
    expect((screen.getByRole("button", { name: "发送消息" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("菜单按 Esc 关闭并把焦点还给触发按钮", async () => {
    const user = userEvent.setup();
    render(<ChatComposer apps={APPS} />);
    const trigger = screen.getByRole("button", { name: /连接应用/ });
    await user.click(trigger);
    expect(await screen.findByRole("menu")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("隐藏底栏时应用移入添加菜单，切换计划模式会传给发送回调", async () => {
    const user = userEvent.setup();
    const sent: ChatComposerSendDetails[] = [];
    render(
      <ChatComposer
        apps={APPS}
        defaultConnectedApps={["mail"]}
        tray={false}
        onSend={(_, d) => sent.push(d)}
      />,
    );
    const add = screen.getByRole("button", { name: "添加附件" });
    await user.click(add);
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "TeamChat" }));
    await user.click(screen.getByRole("menuitemcheckbox", { name: /计划模式/ }));
    await user.type(screen.getByRole("textbox"), "列出步骤{Enter}");
    expect(sent).toMatchObject([{ apps: ["mail", "chat"], plan: true }]);
  });
});
