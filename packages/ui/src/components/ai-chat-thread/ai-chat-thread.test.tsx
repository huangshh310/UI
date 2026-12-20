import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiChatThread, type AiChatMessage, type AiChatVote } from "../../index.js";

afterEach(cleanup);

const SAMPLE_MESSAGES: AiChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "周末想去京都看红叶，两天一晚怎么安排？",
    timestamp: "09:41",
  },
  {
    id: "m2",
    role: "assistant",
    timestamp: "09:41",
    thinking: {
      duration: "3 秒",
      defaultOpen: false,
      steps: [{ title: "按东西片区分天", detail: "把东山与岚山拆开安排，减少跨城换乘。" }],
    },
    webSearch: {
      query: "京都红叶错峰路线",
      resultsCount: 3,
      duration: "1.2s",
    },
    content: "推荐一天东山、一天岚山。",
    citations: [
      {
        monogram: "京",
        label: "京都观光协会",
        href: "https://example.org/kyoto",
        snippet: "建议 08:30 前入园以避开客流高峰。",
      },
    ],
    variants: ["推荐一天东山、一天岚山。", "偏爱安静可以改去大原三千院。"],
  },
];

describe("AiChatThread", () => {
  it("渲染用户数据并支持切换版本、反馈、重新生成与追问回调", async () => {
    const user = userEvent.setup();
    const onFeedback = vi.fn<(id: string, vote: AiChatVote) => void>();
    const onFollowUp = vi.fn<(prompt: string) => void>();
    const onSend = vi.fn<(prompt: string) => void>();
    const onRegenerate = vi.fn<(id: string) => void>();

    render(
      <AiChatThread
        data={SAMPLE_MESSAGES}
        followUps={["如果下雨怎么调整路线？"]}
        onFeedback={onFeedback}
        onFollowUp={onFollowUp}
        onSend={onSend}
        onRegenerate={onRegenerate}
      />,
    );

    expect(screen.getByText("1 / 2")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "下一版本回复" }));
    expect(screen.getByText("2 / 2")).toBeTruthy();
    expect(screen.getByText(/大原三千院/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "赞同回复" }));
    expect(onFeedback).toHaveBeenCalledWith("m2", "up");

    await user.click(screen.getByRole("button", { name: "重新生成" }));
    expect(onRegenerate).toHaveBeenCalledWith("m2");

    await user.click(screen.getByRole("button", { name: "如果下雨怎么调整路线？" }));
    expect(onFollowUp).toHaveBeenCalledWith("如果下雨怎么调整路线？");
    expect(onSend).toHaveBeenCalledWith("如果下雨怎么调整路线？");
  });

  it("未提供回调时不渲染动作入口且不自行追加消息", () => {
    render(<AiChatThread data={SAMPLE_MESSAGES} followUps={["追问一"]} />);

    expect(screen.queryByRole("button", { name: "重新生成" })).toBeNull();
    expect(screen.queryByRole("button", { name: "追问一" })).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("支持受控模式管理 feedback 与 activeVariants", async () => {
    const user = userEvent.setup();
    const onVariantsChange = vi.fn<(next: Record<string, number>) => void>();
    const onFeedbackChange = vi.fn<(next: Record<string, AiChatVote>) => void>();

    render(
      <AiChatThread
        data={SAMPLE_MESSAGES}
        activeVariants={{ m2: 1 }}
        feedback={{ m2: "down" }}
        onActiveVariantsChange={onVariantsChange}
        onFeedbackChange={onFeedbackChange}
      />,
    );

    expect(screen.getByText("2 / 2")).toBeTruthy();
    expect(screen.getByRole("button", { name: "改进回复" }).getAttribute("aria-pressed")).toBe(
      "true",
    );

    await user.click(screen.getByRole("button", { name: "上一版本回复" }));
    expect(onVariantsChange).toHaveBeenCalledWith({ m2: 0 });
    expect(screen.getByText("2 / 2")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "赞同回复" }));
    expect(onFeedbackChange).toHaveBeenCalledWith({ m2: "up" });
  });

  it("支持 adapter 转换自有数据结构与 labels 覆盖", () => {
    interface ApiTurn {
      turnId: string;
      from: "human" | "bot";
      body: string;
    }
    const raw: ApiTurn[] = [
      { turnId: "t1", from: "human", body: "Need a checklist" },
      { turnId: "t2", from: "bot", body: "Here is your checklist." },
    ];

    render(
      <AiChatThread
        data={raw}
        adapter={(turns) =>
          turns.map((turn) => ({
            id: turn.turnId,
            role: turn.from === "human" ? "user" : "assistant",
            content: turn.body,
          }))
        }
        onSend={vi.fn<(prompt: string) => void>()}
        labels={{ placeholder: "Ask a follow-up", send: "Send" }}
      />,
    );

    expect(screen.getByText("Need a checklist")).toBeTruthy();
    expect(screen.getByText("Here is your checklist.")).toBeTruthy();
    expect(screen.getByPlaceholderText("Ask a follow-up")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Send" })).toBeTruthy();
  });

  it("支持空态、加载态、错误态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const view = render(<AiChatThread />);
    expect(screen.getByText("还没有对话")).toBeTruthy();

    view.rerender(<AiChatThread status="loading" labels={{ loading: "正在读取历史记录" }} />);
    expect(screen.getByText("正在读取历史记录")).toBeTruthy();
    expect(view.container.querySelector('[aria-busy="true"]')).toBeTruthy();

    view.rerender(<AiChatThread status="error" error="消息服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("消息服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 seamless 变体、流式生成态与停止生成回调", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn<() => void>();
    const { container } = render(
      <AiChatThread
        variant="seamless"
        onStop={onStop}
        data={[
          {
            id: "s1",
            role: "assistant",
            model: "阅读助手",
            meta: "实时整理",
            streaming: true,
            content: "正在为你整理通勤降噪耳机的佩戴对比…",
          },
        ]}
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
    const onSend = vi.fn<(prompt: string) => void>();
    render(<AiChatThread data={SAMPLE_MESSAGES} onSend={onSend} />);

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
    expect(onSend).toHaveBeenCalledWith("带老人出行怎么更省力？");
  });
});
