import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AgentConsensus, type ConsensusVote } from "../../index.js";

afterEach(cleanup);
const agents = [
  { id: "a", name: "架构" },
  { id: "b", name: "成本" },
  { id: "c", name: "安全" },
];
const options = [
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
        agents={agents}
        options={options}
        round={2}
        votes={[
          ...votes,
          { agent: "b" },
          { agent: "c", option: "missing" },
          { agent: "other", option: "cloud" },
        ]}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("第 2 轮 · 1/3 已回答");
    expect(screen.getByText("1 票")).toBeTruthy();
    expect(screen.queryByText("达成共识")).toBeNull();
  });
  it("恰好达到门槛或最高票并列时不选出共识", () => {
    const view = render(
      <AgentConsensus agents={agents} options={options} votes={votes} quorum={2 / 3} />,
    );
    expect(screen.getByRole("status").textContent).toBe("未达成共识");
    view.rerender(
      <AgentConsensus agents={agents.slice(1)} options={options} votes={votes} quorum={0.4} />,
    );
    expect(screen.getByRole("status").textContent).toBe("未达成共识");
    expect(screen.queryByText(/保留审计记录/)).toBeNull();
  });
  it("改票后重新分配票数，异议随获胜选项切换", () => {
    const props = { agents, options, question: "数据存放在哪里？" };
    const view = render(<AgentConsensus {...props} votes={votes} />);
    expect(screen.getByRole("status").textContent).toBe("2/3 赞同");
    expect(
      within(screen.getByRole("list", { name: "异议" })).getByText(/保留审计记录/),
    ).toBeTruthy();
    view.rerender(
      <AgentConsensus {...props} votes={[...votes, { agent: "b", option: "local" }]} />,
    );
    const answers = within(screen.getByRole("list", { name: "候选方案" })).getAllByRole("listitem");
    expect(answers[0]?.textContent).toContain("达成共识");
    expect(answers[0]?.textContent).toContain("2 票");
    expect(answers[1]?.textContent).toContain("1 票");
    expect(screen.queryByText(/保留审计记录/)).toBeNull();
  });
  it("清空参与者后不保留上次结果", () => {
    const view = render(<AgentConsensus agents={agents} options={options} votes={votes} />);
    view.rerender(<AgentConsensus agents={[]} options={options} votes={votes} />);
    expect(screen.getByRole("status").textContent).toBe("等待智能体加入");
    expect(screen.queryByText("达成共识")).toBeNull();
  });
});
