import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MessageActions,
  MessageVersionText,
  type MessageFeedbackDetail,
  type MessageFeedbackVote,
} from "../../index.js";

const VERSIONS = [
  "2.4 版本新增共享工作区、同步耗时减半，并修复 Windows 导出异常。",
  "共享工作区现已随 2.4 发布，同步速度翻倍，Windows 导出问题已修复。",
];

afterEach(cleanup);

describe("MessageActions", () => {
  it("渲染完整核心 4 项操作，复制触发 onCopy 与已复制状态播报", async () => {
    const ref = createRef<HTMLDivElement>();
    const onCopy = vi.fn<(text: string) => void>();
    render(<MessageActions ref={ref} text={VERSIONS[0]} onCopy={onCopy} />);

    expect(ref.current?.tagName).toBe("DIV");
    expect(screen.getByRole("group", { name: "消息操作" })).toBeTruthy();

    const copyBtn = screen.getByRole("button", { name: "复制回复" });
    await userEvent.click(copyBtn);

    expect(onCopy).toHaveBeenCalledWith(VERSIONS[0]);
    expect(screen.getByRole("button", { name: "已复制" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("已复制");
  });

  it("多版本模式下展开版本切换器，切换版本边界禁用并按版本独立隔离投票状态", async () => {
    const onVersionChange = vi.fn<(index: number) => void>();
    const onFeedback = vi.fn<(vote: MessageFeedbackVote, detail?: MessageFeedbackDetail) => void>();

    render(
      <MessageActions
        versions={VERSIONS}
        defaultVersion={1}
        onVersionChange={onVersionChange}
        onFeedback={onFeedback}
      />,
    );

    const prevBtn = screen.getByRole("button", { name: "上一版本" });
    const nextBtn = screen.getByRole("button", { name: "下一版本" });
    expect(prevBtn.hasAttribute("disabled")).toBe(false);
    expect(nextBtn.hasAttribute("disabled")).toBe(true);
    expect(screen.getAllByText("2")).toHaveLength(2);

    // 在版本 2 点赞
    const goodBtn = screen.getByRole("button", { name: "赞同回复" });
    await userEvent.click(goodBtn);
    expect(goodBtn.getAttribute("aria-pressed")).toBe("true");
    expect(onFeedback).toHaveBeenCalledWith("up", { version: 1 });

    // 切到版本 1：版本 1 尚未投票，赞同状态归零且上一版本按钮禁用
    await userEvent.click(prevBtn);
    expect(onVersionChange).toHaveBeenCalledWith(0);
    expect(prevBtn.hasAttribute("disabled")).toBe(true);
    expect(goodBtn.getAttribute("aria-pressed")).toBe("false");
  });

  it("点踩展开原因面板（单选互斥 + 其他输入框 + 提交确认），Esc 收起并归还焦点", async () => {
    const onFeedback = vi.fn<(vote: MessageFeedbackVote, detail?: MessageFeedbackDetail) => void>();
    render(<MessageActions text={VERSIONS[0]} onFeedback={onFeedback} />);

    const goodBtn = screen.getByRole("button", { name: "赞同回复" });
    const badBtn = screen.getByRole("button", { name: "不满意回复" });

    // 先点赞再点踩，二者互斥
    await userEvent.click(goodBtn);
    expect(goodBtn.getAttribute("aria-pressed")).toBe("true");

    await userEvent.click(badBtn);
    expect(goodBtn.getAttribute("aria-pressed")).toBe("false");
    expect(badBtn.getAttribute("aria-pressed")).toBe("true");
    expect(badBtn.getAttribute("aria-expanded")).toBe("true");
    expect(onFeedback).toHaveBeenLastCalledWith("down", { version: 0 });

    // 原因单选互斥
    const inaccurate = screen.getByRole("button", { name: "不准确" });
    const tooLong = screen.getByRole("button", { name: "过于冗长" });
    const other = screen.getByRole("button", { name: "其他" });
    const sendBtn = screen.getByRole("button", { name: "发送" });

    expect(sendBtn.hasAttribute("disabled")).toBe(true);
    await userEvent.click(inaccurate);
    expect(inaccurate.getAttribute("aria-pressed")).toBe("true");
    expect(sendBtn.hasAttribute("disabled")).toBe(false);

    await userEvent.click(tooLong);
    expect(inaccurate.getAttribute("aria-pressed")).toBe("false");
    expect(tooLong.getAttribute("aria-pressed")).toBe("true");

    // 切到「其他」展开输入框，未输入前禁用发送
    await userEvent.click(other);
    expect(sendBtn.hasAttribute("disabled")).toBe(true);
    const input = screen.getByRole("textbox", { name: "补充原因" });
    await userEvent.type(input, "缺少迁移步骤");
    expect(sendBtn.hasAttribute("disabled")).toBe(false);

    // 提交触发第二次 onFeedback，展示感谢反馈
    await userEvent.click(sendBtn);
    expect(onFeedback).toHaveBeenLastCalledWith("down", {
      version: 0,
      reasonId: "other",
      reasonLabel: "其他",
      customText: "缺少迁移步骤",
    });
    expect(document.querySelector('[data-slot="message-feedback-thanks"]')?.textContent).toContain(
      "感谢反馈",
    );

    // 重新点踩展开后按 Escape 关闭并把焦点归还点踩按钮
    await userEvent.click(badBtn);
    await userEvent.click(badBtn);
    expect(badBtn.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    expect(badBtn.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(badBtn);
  });

  it("朗读按钮切换 aria-pressed 与 4 柱均衡器并触发 onSpeak", async () => {
    const onSpeak = vi.fn<(speaking: boolean, text: string) => void>();
    render(<MessageActions text={VERSIONS[0]} onSpeak={onSpeak} speakDuration={60000} />);

    const speakBtn = screen.getByRole("button", { name: "朗读回复" });
    expect(speakBtn.getAttribute("aria-pressed")).toBe("false");

    await userEvent.click(speakBtn);
    expect(onSpeak).toHaveBeenCalledWith(true, VERSIONS[0]);
    const stopBtn = screen.getByRole("button", { name: "停止朗读" });
    expect(stopBtn.getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelectorAll('[data-slot="message-eq-bar"]')).toHaveLength(4);

    await userEvent.click(stopBtn);
    expect(onSpeak).toHaveBeenLastCalledWith(false, VERSIONS[0]);
  });

  it("兼容旧版 children 插槽模式以及配套 MessageVersionText 渲染", () => {
    render(
      <div>
        <MessageVersionText text={VERSIONS[0]!} versionKey={0} />
        <MessageActions revealOnHover>
          <button type="button">自定义动作</button>
        </MessageActions>
      </div>,
    );

    expect(screen.getByText(VERSIONS[0]!)).toBeTruthy();
    expect(screen.getByRole("button", { name: "自定义动作" })).toBeTruthy();
  });
});
