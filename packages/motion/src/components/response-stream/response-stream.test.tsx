import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResponseStream, type ResponseSteer, type ResponseStreamData } from "../../index.js";

afterEach(cleanup);

interface RawCompletionResponse {
  content: string;
  state: "streaming" | "stopped" | "failed" | "done";
  author: string;
  usage: { output_tokens: number; elapsed_ms: number };
}

describe("ResponseStream", () => {
  it("流式输出时暂存末尾未完成英文词，按 Esc 可停止并在停止态支持继续", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn<() => void>();
    const onContinue = vi.fn<() => void>();
    const { rerender } = render(
      <ResponseStream
        data={{
          text: "Ship behind a fea",
          streamStatus: "streaming",
          agent: { id: "atlas", name: "Atlas" },
        }}
        onStop={onStop}
        onContinue={onContinue}
      />,
    );
    const article = screen.getByRole("article", { name: "Atlas 回答" });
    expect(article.getAttribute("aria-busy")).toBe("true");
    expect(article.textContent).toContain("生成中");
    expect(article.textContent).not.toContain("fea");
    await user.keyboard("{Escape}");
    expect(onStop).toHaveBeenCalledTimes(1);

    rerender(
      <ResponseStream
        data={{
          text: "Ship behind a feature flag.",
          streamStatus: "stopped",
          agent: { id: "atlas", name: "Atlas" },
        }}
        onStop={onStop}
        onContinue={onContinue}
      />,
    );
    expect(article.getAttribute("aria-busy")).toBe("false");
    expect(article.textContent).toContain("已停止");
    expect(article.textContent).toContain("feature flag.");
    await user.click(screen.getByRole("button", { name: "继续" }));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it("纠偏与排队芯片超出 3 条时可展开，支持移除和在 bends 处插入转向分隔线", async () => {
    const user = userEvent.setup();
    const onRemoveSteer = vi.fn<(id: string) => void>();
    const steers: ResponseSteer[] = [
      { id: "s1", text: "回答再简短一些", kind: "steer" },
      { id: "q1", text: "补充上线检查清单", kind: "queued" },
      { id: "q2", text: "生成邮件草稿", kind: "queued" },
      { id: "q3", text: "汇总风险项", kind: "queued" },
    ];
    const text = "第一段介绍发布策略。\n\n第二段给出精简结论。";
    render(
      <ResponseStream
        data={{
          text,
          streamStatus: "done",
          steer: steers,
          bends: [{ at: text.indexOf("第二段"), text: "回答再简短一些" }],
        }}
        onRemoveSteer={onRemoveSteer}
      />,
    );
    const list = screen.getByRole("list", { name: "生成期间发送的指令" });
    expect(within(list).getByText("纠偏")).toBeTruthy();
    expect(within(list).getByText("下一条")).toBeTruthy();
    expect(within(list).queryByText("汇总风险项")).toBeNull();
    await user.click(within(list).getByRole("button", { name: /\+ 1 条/ }));
    expect(within(list).getByText("汇总风险项")).toBeTruthy();
    await user.click(within(list).getByRole("button", { name: "移除：回答再简短一些" }));
    expect(onRemoveSteer).toHaveBeenCalledWith("s1");
    expect(screen.getByRole("separator", { name: /已转向.*回答再简短一些/ })).toBeTruthy();
  });

  it("完成态渲染代码块与速率指标，支持复制、重新生成、反馈与失败重试", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn<(text: string) => void>();
    const onRegenerate = vi.fn<() => void>();
    const onFeedbackChange = vi.fn<(value: "up" | "down" | null) => void>();
    const onRetry = vi.fn<() => void>();
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const md = "示例：\n\n```ts\nconst ok = true;\n```\n\n完成。";
    const { rerender } = render(
      <ResponseStream
        data={{ text: md, streamStatus: "done", meta: { ms: 6400, tokens: 182 } }}
        showRate
        onCopy={onCopy}
        onRegenerate={onRegenerate}
        onFeedbackChange={onFeedbackChange}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("ts")).toBeTruthy();
    expect(screen.getByText("const ok = true;")).toBeTruthy();
    expect(screen.getByText("6.4s · 182 tokens · 28.4 tok/s")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "复制回答" }));
    expect(onCopy).toHaveBeenCalledWith(md);
    await user.click(screen.getByRole("button", { name: "复制代码" }));
    expect(writeText).toHaveBeenCalledWith("const ok = true;");
    await user.click(screen.getByRole("button", { name: "重新生成" }));
    expect(onRegenerate).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "有帮助" }));
    expect(onFeedbackChange).toHaveBeenCalledWith("up");

    rerender(
      <ResponseStream
        data={{
          text: "已完成前半段内容。",
          streamStatus: "failed",
          error: "连接超时，请稍后重试。",
        }}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText("连接超时，请稍后重试。")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持加载态、空态与错误态视图，并在非成功态保持回答者标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const agent = { id: "compass", name: "Compass" };

    const { rerender } = render(<ResponseStream agent={agent} status="loading" />);
    expect(screen.getByText("Compass")).toBeTruthy();
    expect(screen.getByRole("article").getAttribute("aria-busy")).toBe("true");

    rerender(<ResponseStream agent={agent} labels={{ empty: "等待首条回复" }} />);
    expect(screen.getByText("Compass")).toBeTruthy();
    expect(screen.getByText("等待首条回复")).toBeTruthy();

    rerender(
      <ResponseStream agent={agent} status="error" error="流式通道断开" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("流式通道断开");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter 转换、formatValue、labels 覆盖与受控 feedback", async () => {
    const user = userEvent.setup();
    const onFeedbackChange = vi.fn<(value: "up" | "down" | null) => void>();
    const raw: RawCompletionResponse = {
      content: "Roll out to 10% first.",
      state: "done",
      author: "Copilot",
      usage: { output_tokens: 120, elapsed_ms: 3000 },
    };

    render(
      <ResponseStream
        data={raw}
        adapter={(src: RawCompletionResponse): ResponseStreamData => ({
          text: src.content,
          streamStatus: src.state,
          agent: { id: "copilot", name: src.author },
          meta: { tokens: src.usage.output_tokens, ms: src.usage.elapsed_ms },
        })}
        showRate
        feedback="up"
        onFeedbackChange={onFeedbackChange}
        formatValue={(v, unit) => (unit === "tokens" ? `${v}` : v.toFixed(0))}
        labels={{ helpful: "Helpful", tokensUnit: "tok", rateUnit: "t/s" }}
      />,
    );

    expect(screen.getByText("Copilot")).toBeTruthy();
    expect(screen.getByText("3s · 120 tok · 40 t/s")).toBeTruthy();
    const btn = screen.getByRole("button", { name: "Helpful" });
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    await user.click(btn);
    expect(onFeedbackChange).toHaveBeenCalledWith(null);
    expect(btn.getAttribute("aria-pressed")).toBe("true");
  });

  it("流式期间可通过内联指令输入提交纠偏或排队，并在输入框内按 Esc 不触发停止", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn<() => void>();
    const onSteer = vi.fn<(text: string, kind: "steer" | "queued") => void>();
    render(
      <ResponseStream
        data={{ text: "正在分析配置项，", streamStatus: "streaming" }}
        onStop={onStop}
        onSteer={onSteer}
      />,
    );
    await user.click(screen.getByRole("button", { name: "补充指令" }));
    const input = screen.getByRole("textbox", { name: "输入纠偏或排队指令" });
    await user.type(input, "只保留核心结论");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onStop).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "发送纠偏" }));
    expect(onSteer).toHaveBeenCalledWith("只保留核心结论", "steer");
  });
});
