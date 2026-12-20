import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentConsensus,
  type AgentConsensusData,
  type ConsensusOption,
  type ConsensusVote,
} from "../../index.js";

afterEach(cleanup);

const agents = [
  { id: "a", name: "架构" },
  { id: "b", name: "成本" },
  { id: "c", name: "安全" },
];
const options: ConsensusOption[] = [
  { id: "local", label: "本地" },
  { id: "cloud", label: "云端" },
];
const votes: ConsensusVote[] = [
  { agent: "a", option: "cloud" },
  { agent: "b", option: "cloud" },
  { agent: "c", option: "local", reason: "保留审计记录" },
];

describe("AgentConsensus", () => {
  it("以全部成员为分母，忽略无效选项、未知成员和已撤回的投票", () => {
    render(
      <AgentConsensus
        data={{
          agents,
          options,
          round: 2,
          votes: [
            ...votes,
            { agent: "b" },
            { agent: "c", option: "missing" },
            { agent: "other", option: "cloud" },
          ],
        }}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("第 2 轮 · 1/3 已回答");
    expect(screen.getByText("1 票")).toBeTruthy();
    expect(screen.queryByText("达成共识")).toBeNull();
  });

  it("恰好达到门槛或最高票并列时不选出共识", () => {
    const view = render(<AgentConsensus data={{ agents, options, votes }} quorum={2 / 3} />);
    expect(screen.getByRole("status").textContent).toBe("未达成共识");

    view.rerender(
      <AgentConsensus data={{ agents: agents.slice(1), options, votes }} quorum={0.4} />,
    );
    expect(screen.getByRole("status").textContent).toBe("未达成共识");
    expect(screen.queryByText(/保留审计记录/)).toBeNull();
  });

  it("改票后重新分配票数，异议随获胜选项切换", () => {
    const view = render(
      <AgentConsensus question="数据存放在哪里？" data={{ agents, options, votes }} />,
    );
    expect(screen.getByRole("status").textContent).toBe("2/3 赞同");
    expect(
      within(screen.getByRole("list", { name: "异议" })).getByText(/保留审计记录/),
    ).toBeTruthy();

    view.rerender(
      <AgentConsensus
        question="数据存放在哪里？"
        data={{ agents, options, votes: [...votes, { agent: "b", option: "local" }] }}
      />,
    );
    const answers = within(screen.getByRole("list", { name: "候选方案" })).getAllByRole("listitem");
    expect(answers[0]?.textContent).toContain("达成共识");
    expect(answers[0]?.textContent).toContain("2 票");
    expect(answers[1]?.textContent).toContain("1 票");
    expect(screen.queryByText(/保留审计记录/)).toBeNull();
  });

  it("支持 adapter 转换任意结构、自定义 labels 与 formatValue", () => {
    interface PollApi {
      voters: { uid: string; title: string }[];
      choices: { code: string; name: string }[];
      ballots: { voter_uid: string; choice_code: string; note?: string }[];
    }
    const poll: PollApi = {
      voters: [
        { uid: "v1", title: "Alpha" },
        { uid: "v2", title: "Beta" },
        { uid: "v3", title: "Gamma" },
      ],
      choices: [
        { code: "yes", name: "Ship now" },
        { code: "no", name: "Wait" },
      ],
      ballots: [
        { voter_uid: "v1", choice_code: "yes" },
        { voter_uid: "v2", choice_code: "yes" },
        { voter_uid: "v3", choice_code: "no", note: "Need soak test" },
      ],
    };
    const adapter = (source: PollApi): AgentConsensusData => ({
      agents: source.voters.map((v) => ({ id: v.uid, name: v.title })),
      options: source.choices.map((c) => ({ id: c.code, label: c.name })),
      votes: source.ballots.map((b) => ({
        agent: b.voter_uid,
        option: b.choice_code,
        reason: b.note,
      })),
    });

    render(
      <AgentConsensus
        title="Release Vote"
        data={poll}
        adapter={adapter}
        formatValue={(n) => `#${n}`}
        labels={{
          consensusReached: "Agreed",
          voteCount: (count) => `${count} votes`,
          agreedRatio: (agreed, total) => `${agreed}/${total} agreed`,
        }}
      />,
    );
    expect(screen.getByText("Release Vote")).toBeTruthy();
    expect(screen.getByText("Agreed")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("#2/#3 agreed");
  });

  it("仅在提供 onOptionSelect 时渲染候选方案交互按钮并返回原始方案载荷", async () => {
    const user = userEvent.setup();
    const onOptionSelect = vi.fn<(option: ConsensusOption) => void>();
    const { rerender } = render(<AgentConsensus data={{ agents, options, votes }} />);
    expect(screen.queryByRole("button")).toBeNull();

    rerender(<AgentConsensus data={{ agents, options, votes }} onOptionSelect={onOptionSelect} />);
    await user.click(screen.getByRole("button", { name: /云端/ }));
    expect(onOptionSelect).toHaveBeenCalledWith(options[1]);
  });

  it("在加载、空态与错误态下保持标题可见，清空成员进入空态且支持 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<AgentConsensus title="架构评审" status="loading" />);
    expect(screen.getByText("架构评审")).toBeTruthy();
    expect(
      container.querySelector('[data-slot="agent-consensus"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(<AgentConsensus title="架构评审" data={{ agents: [], options, votes }} />);
    expect(screen.getByText("架构评审")).toBeTruthy();
    expect(screen.getByText("暂无投票数据")).toBeTruthy();
    expect(screen.queryByText("达成共识")).toBeNull();

    rerender(
      <AgentConsensus
        title="架构评审"
        status="error"
        error="投票服务暂时不可用"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("投票服务暂时不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
