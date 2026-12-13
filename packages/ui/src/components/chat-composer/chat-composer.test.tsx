import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ChatComposer } from "../../index.js";

afterEach(cleanup);

describe("ChatComposer", () => {
  it("输入文本后 Enter 发送并携带模型、文件夹与应用信息", async () => {
    const user = userEvent.setup();
    const sent: [string, object][] = [];
    render(<ChatComposer onSend={(m, d) => sent.push([m, d])} />);
    const field = screen.getByRole("textbox", { name: "消息" });
    await user.type(field, "汇总本周进展{Enter}");
    expect(sent.length).toBe(1);
    expect(sent[0]![0]).toBe("汇总本周进展");
    expect((sent[0]![1] as { model: string }).model).toBe("auto");
    expect((sent[0]![1] as { apps: string[] }).apps).toEqual(["gmail"]);
    expect((field as HTMLTextAreaElement).value).toBe("");
  });

  it("模型选择器支持键盘导航并回调选择", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(<ChatComposer onModelChange={(m) => picked.push(m.id)} />);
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
    render(<ChatComposer onFolderChange={(f) => changes.push(f)} />);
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
    render(<ChatComposer onAppsChange={(c) => calls.push(c)} />);
    await user.click(screen.getByRole("button", { name: /连接应用/ }));
    const slack = await screen.findByRole("menuitemcheckbox", { name: /Slack/ });
    await user.click(slack);
    expect(calls).toEqual([["gmail", "slack"]]);
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Gmail/ }));
    expect(calls[1]).toEqual(["slack"]);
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

  it("请求批准时展示加载并声明 aria-busy，结束后恢复", async () => {
    const user = userEvent.setup();
    const calls: number[] = [];
    render(<ChatComposer loadMs={80} onRequestApproval={() => calls.push(1)} />);
    const button = screen.getByRole("button", { name: "请求批准" });
    await user.click(button);
    expect(calls).toEqual([1]);
    expect(button.getAttribute("aria-busy")).toBe("true");
    await waitFor(() => expect(button.getAttribute("aria-busy")).toBeNull());
  });

  it("空白消息禁用发送，Shift+Enter 换行不发送", async () => {
    const user = userEvent.setup();
    const sent: string[] = [];
    render(<ChatComposer onSend={(m) => sent.push(m)} />);
    const button = screen.getByRole("button", { name: "发送消息" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    const field = screen.getByRole("textbox", { name: "消息" });
    await user.type(field, "a{Shift>}{Enter}{/Shift}b{Enter}");
    expect(sent).toEqual(["a\nb"]);
  });

  it("菜单按 Esc 关闭并把焦点还给触发按钮", async () => {
    const user = userEvent.setup();
    render(<ChatComposer />);
    const trigger = screen.getByRole("button", { name: /连接应用/ });
    await user.click(trigger);
    expect(await screen.findByRole("menu")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
  it("隐藏底栏时应用移入添加菜单，切换计划模式会传给发送回调", async () => {
    const user = userEvent.setup();
    const sent: object[] = [];
    render(<ChatComposer tray={false} onSend={(_, d) => sent.push(d)} />);
    const add = screen.getByRole("button", { name: "添加附件" });
    await user.click(add);
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "Slack" }));
    await user.click(screen.getByRole("menuitemcheckbox", { name: /计划模式/ }));
    await user.type(screen.getByRole("textbox"), "列出步骤{Enter}");
    expect(sent).toMatchObject([{ apps: ["gmail", "slack"], plan: true }]);
  });
});
