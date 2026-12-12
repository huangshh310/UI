"use client";

import { AgentConsensus, type ConsensusVote } from "@matt-ui/ui";
import { Cloud, Columns3, Server } from "lucide-react";
import { useEffect, useState } from "react";

const agents = [
  { id: "architecture", name: "架构助手" },
  { id: "cost", name: "成本助手" },
  { id: "security", name: "安全助手" },
  { id: "data", name: "数据助手" },
  { id: "operations", name: "运维助手" },
];
const options = [
  { id: "column", label: "列式数据库", detail: "批量分析", icon: <Columns3 /> },
  { id: "local", label: "现有关系数据库", detail: "自行部署", icon: <Server /> },
  { id: "managed", label: "云数据仓库", detail: "托管服务", icon: <Cloud /> },
];
const first: ConsensusVote[] = [
  { agent: "architecture", option: "column" },
  { agent: "cost", option: "local" },
  { agent: "security", option: "local", reason: "客户事件需要保留在现有私有网络内。" },
  { agent: "data", option: "column" },
  { agent: "operations", option: "managed" },
];
const changeVote = (votes: ConsensusVote[], id: string) =>
  votes.map((vote) => (vote.agent === id ? { agent: id, option: "column" } : vote));
const second = changeVote(first, "operations");
const frames = [
  ...first.map((_, i) => first.slice(0, i)),
  first,
  second,
  changeVote(second, "cost"),
];
const last = frames.length - 1;

export const AgentConsensusBasic = () => {
  const [step, setStep] = useState(last);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    const play = (index: number) => {
      setStep(index);
      const delay = index === last ? 4200 : index === first.length ? 1800 : 900;
      timer = window.setTimeout(() => play((index + 1) % frames.length), delay);
    };
    const sync = () => {
      clearTimeout(timer);
      if (media.matches) setStep(last);
      else timer = window.setTimeout(() => play(0), 1000);
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      clearTimeout(timer);
      media.removeEventListener("change", sync);
    };
  }, []);
  return (
    <AgentConsensus
      className="max-w-[640px]"
      question="用户行为数据存在哪里？"
      agents={agents}
      options={options}
      votes={frames[step]!}
      round={step > first.length ? 2 : 1}
    />
  );
};
