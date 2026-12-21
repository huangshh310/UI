/**
 * PromptTray 单元测试与交互行为验证。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  PromptTray,
  type PromptTrayFile,
  type PromptTrayHandle,
  type PromptTrayMessage,
  type PromptTrayMode,
  type PromptTrayModel,
} from "./index.js";

afterEach(cleanup);

const TEST_MODELS: readonly PromptTrayModel[] = [
  { id: "sonnet", name: "Claude Sonnet 5.5", short: "Sonnet 5.5", group: "Anthropic" },
  { id: "gpt5", name: "GPT-5", short: "GPT-5", group: "OpenAI" },
  { id: "gpro", name: "Gemini 2.5 Pro", short: "Gemini 2.5 Pro", group: "Google" },
];

const TEST_MODES: readonly PromptTrayMode[] = [
  { id: "plan", label: "规划", note: "先梳理执行步骤", placeholder: "描述需要规划的任务" },
  { id: "debug", label: "排查", note: "定位问题根因", placeholder: "描述故障或粘贴报错" },
];

const TEST_FILES: readonly PromptTrayFile[] = [
  { id: "f1", name: "设计评审-第48周.pdf", size: 2_400_000, kind: "file" },
  { id: "f2", name: "composer-v8.png", size: 1_100_000, kind: "image" },
];

describe("PromptTray", () => {
  it("渲染顶部附件托盘并支持移除附件、选择模式/开关/模型及发送完整载荷", () => {
    const sent: PromptTrayMessage[] = [];

    render(
      <PromptTray
        models={TEST_MODELS}
        defaultModel="sonnet"
        modes={TEST_MODES}
        defaultFiles={TEST_FILES}
        defaultValue="总结本周评审结论"
        onSend={(msg) => sent.push(msg)}
      />,
    );

    expect(screen.getByText("设计评审-第48周.pdf")).toBeTruthy();
    expect(screen.getByText("composer-v8.png")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "移除 设计评审-第48周.pdf" }));
    expect(screen.queryByText("设计评审-第48周.pdf")).toBeNull();
    expect(screen.getByText("composer-v8.png")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "打开模式、文件与选项" }));
    fireEvent.click(screen.getByRole("switch", { name: "联网搜索" }));
    fireEvent.click(screen.getByRole("switch", { name: "深度思考" }));
    fireEvent.click(screen.getByRole("button", { name: /规划/ }));

    expect(screen.getByRole("button", { name: "规划模式，点击清除" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "联网搜索已开启，点击关闭" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "深度思考已开启，点击关闭" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "当前模型：Claude Sonnet 5.5" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "GPT-5" }));
    expect(screen.getByRole("button", { name: "当前模型：GPT-5" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "发送" }));
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      text: "总结本周评审结论",
      mode: "plan",
      model: "gpt5",
      web: true,
      think: true,
    });
    expect(sent[0]?.files.map((f) => f.id)).toEqual(["f2"]);
  });

  it("支持 + 菜单搜索过滤、超长粘贴折叠为附件胶囊与语音备忘录制附加", () => {
    render(<PromptTray models={TEST_MODELS} modes={TEST_MODES} />);

    fireEvent.click(screen.getByRole("button", { name: "打开模式、文件与选项" }));
    const search = screen.getByPlaceholderText("搜索模式与选项…");
    fireEvent.change(search, { target: { value: "深度" } });
    expect(screen.getByRole("switch", { name: "深度思考" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /规划/ })).toBeNull();

    fireEvent.keyDown(search, { key: "Escape" });

    const textarea = screen.getByRole("textbox", { name: "提示词输入" });
    const longPaste = Array.from({ length: 35 }, (_, i) => `第 ${i + 1} 行日志内容`).join("\n");
    fireEvent.paste(textarea, {
      clipboardData: {
        files: [],
        getData: (type: string) => (type === "text/plain" ? longPaste : ""),
      },
    });
    expect(screen.getByText("粘贴文本 · 35 行")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "录制语音备忘" }));
    expect(screen.getByRole("button", { name: "放弃语音" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "附加语音备忘" }));
    expect(screen.getByText("语音备忘")).toBeTruthy();
  });

  it("在 busy 态显示停止按钮与思考状态行，深度思考开启时显示耗时并支持 Esc 停止与 handleRef", () => {
    let stopCount = 0;
    const sent: PromptTrayMessage[] = [];
    const handleRef = createRef<PromptTrayHandle>();

    const { rerender } = render(
      <PromptTray
        handleRef={handleRef}
        models={TEST_MODELS}
        defaultModel="sonnet"
        modes={TEST_MODES}
        defaultThink
        busy
        onStop={() => {
          stopCount += 1;
        }}
        onSend={(msg) => sent.push(msg)}
      />,
    );

    expect(screen.getByText("Sonnet 5.5 正在思考")).toBeTruthy();
    expect(screen.getByTestId("prompt-tray-thinking-timer")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "停止生成" }));
    expect(stopCount).toBe(1);

    rerender(
      <PromptTray
        handleRef={handleRef}
        models={TEST_MODELS}
        defaultModel="sonnet"
        modes={TEST_MODES}
        defaultThink={false}
        busy={false}
        onStop={() => {
          stopCount += 1;
        }}
        onSend={(msg) => sent.push(msg)}
      />,
    );

    act(() => {
      handleRef.current?.type("检查接口超时原因");
      handleRef.current?.mode("debug");
      handleRef.current?.attach([TEST_FILES[0]!]);
    });
    act(() => {
      handleRef.current?.send();
    });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      text: "检查接口超时原因",
      mode: "debug",
      model: "sonnet",
    });
  });

  it("超过字数上限时显示计数并禁用发送，未传入 models 时隐藏模型选择按钮", () => {
    render(<PromptTray limit={20} defaultValue="123456789012345678901" onSend={() => undefined} />);

    expect(screen.getByText("21 / 20")).toBeTruthy();
    expect((screen.getByRole("button", { name: "发送" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: /当前模型/ })).toBeNull();
  });
});
