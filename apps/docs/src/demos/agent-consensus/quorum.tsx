import { AgentConsensus } from "@matt-ui/ui";

export const QuorumDemo = () => (
  <AgentConsensus
    className="max-w-[640px]"
    title="发布评审"
    question="今天是否全量发布？"
    quorum={0.75}
    agents={[
      { id: "dev", name: "研发助手" },
      { id: "qa", name: "测试助手" },
      { id: "ops", name: "运维助手" },
      { id: "risk", name: "风险评估" },
    ]}
    options={[
      { id: "release", label: "全量发布", detail: "今天上线" },
      { id: "hold", label: "保留灰度", detail: "观察一天" },
    ]}
    votes={[
      { agent: "dev", option: "release" },
      { agent: "qa", option: "release" },
      { agent: "ops", option: "release" },
      { agent: "risk", option: "hold" },
    ]}
  />
);
