import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiChatThread } from "../../index.js";

afterEach(cleanup);

describe("AiChatThread", () => {
  it("支持切换助手多版本回复分支、点赞反馈与点击情境追问追加真实对话", async () => {
    const user = userEvent.setup();
    const onFeedback = vi.fn<(id: string, vote: "up" | "down") => void>();
    const onFollowUp = vi.fn<(prompt: string) => void>();

    render(<AiChatThread onFeedback={onFeedback} onFollowUp={onFollowUp} />);
    expect(screen.getByText("1 / 2")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "下一版本回复" }));
    expect(screen.getByText("2 / 2")).toBeTruthy();
    expect(screen.getByText(/大原三千院/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "赞同回复" }));
    expect(onFeedback).toHaveBeenCalledWith("m2", "up");

    await user.click(screen.getByRole("button", { name: "如果下雨怎么调整路线？" }));
    expect(onFollowUp).toHaveBeenCalledWith("如果下雨怎么调整路线？");
    expect(screen.getByText(/诗仙堂与圆光寺/)).toBeTruthy();
  });

  it("连续快速点击多次追问时生成唯一消息键且无控制台告警", async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<AiChatThread followUps={["追问一", "追问二"]} />);
    await user.click(screen.getByRole("button", { name: "追问一" }));
    await user.click(screen.getByRole("button", { name: "追问二" }));

    expect(screen.getByText(/关于「追问一」/)).toBeTruthy();
    expect(screen.getByText(/关于「追问二」/)).toBeTruthy();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("支持 seamless 变体、流式生成态与停止生成回调", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn<() => void>();
    const { container } = render(
      <AiChatThread
        variant="seamless"
        onStop={onStop}
        initialMessages={[
          {
            id: "s1",
            role: "assistant",
            model: "阅读助手",
            meta: "实时整理",
            streaming: true,
            content: "正在为你整理通勤降噪耳机的佩戴对比…",
          },
        ]}
        followUps={[]}
      />,
    );
    expect(container.querySelector('[data-variant="seamless"]')).toBeTruthy();
    expect(screen.getByText("生成中")).toBeTruthy();
    expect(screen.getByText("实时整理")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "停止生成" }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("默认收起过程披露，支持点击展开思考步骤、点击来源核验摘录与追问输入提交", async () => {
    const user = userEvent.setup();
    render(<AiChatThread />);

    const processToggle = screen.getByRole("button", { name: /已思考 3 秒 · 参考 3 处来源/ });
    expect(processToggle.getAttribute("aria-expanded")).toBe("false");
    await user.click(processToggle);
    expect(processToggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/按东西片区分天/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /京都观光协会/ }));
    expect(screen.getByText(/建议 08:30 前入园/)).toBeTruthy();

    const input = screen.getByPlaceholderText("继续聊聊，或补充你的偏好…");
    await user.type(input, "带老人出行怎么更省力？");
    await user.click(screen.getByRole("button", { name: "发送追问" }));
    expect(screen.getByText(/关于「带老人出行怎么更省力？」/)).toBeTruthy();
  });
});
