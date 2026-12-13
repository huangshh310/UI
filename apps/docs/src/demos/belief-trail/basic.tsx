"use client";

import { BeliefTrail, type BeliefSource } from "@matt-ui/ui";
import { NotionLogoIcon, GithubLogoIcon, GoogleDriveLogoIcon } from "@phosphor-icons/react";
import { Layers } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SlackMark } from "@/demos/agent-ledger/brand-marks";

const wiki = <NotionLogoIcon weight="fill" />;
const chat = <SlackMark />;
const drive = <GoogleDriveLogoIcon className="text-success" weight="fill" />;
const git = <GithubLogoIcon weight="fill" />;
const issue = <Layers className="text-info" />;
const topics: { name: string; question: string; sources: BeliefSource[] }[] = [
  {
    name: "AI 法案",
    question: "欧盟 AI 法案适用于我们的客服机器人吗？",
    sources: [
      {
        id: "wiki",
        title: "AI 法案概览",
        icon: wiki,
        domain: "内部知识库",
        belief: 68,
        note: "对话机器人有告知用户的义务。",
      },
      {
        id: "chat",
        title: "#法务 · 客服机器人属于最低风险吗？",
        icon: chat,
        domain: "法务频道",
        belief: 55,
        note: "客服场景可能不属于高风险系统。",
      },
      {
        id: "eu",
        title: "欧盟 AI 法案 · 第 50 条",
        icon: drive,
        domain: "EUR-Lex",
        href: "https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng",
        belief: 71,
        note: "一般透明度义务同样涉及直接与人交互的系统。",
      },
      {
        id: "repo",
        title: "support-bot · 模型配置",
        icon: git,
        domain: "代码仓库",
        belief: 64,
        note: "需区分部署方和提供方的责任。",
      },
      {
        id: "memo",
        title: "面向客户的对话服务合规备忘录",
        icon: drive,
        domain: "共享云盘",
        belief: 82,
        note: "备忘录建议在首次对话中明确提示用户。",
      },
      {
        id: "review",
        title: "LEGAL-112 · 客服机器人风险复核",
        icon: issue,
        domain: "项目管理",
        belief: 88,
        note: "复核未发现适用的豁免情形。",
      },
    ],
  },
  {
    name: "SOC 2 声明",
    question: "定价页可以声明已通过 SOC 2 审计吗？",
    sources: [
      {
        id: "sales",
        title: "#销售 · 审计已经完成了吗？",
        icon: chat,
        domain: "销售频道",
        belief: 72,
        note: "销售团队已经这样答复过客户。",
      },
      {
        id: "wiki",
        title: "安全合规概览",
        icon: wiki,
        domain: "内部知识库",
        belief: 46,
        note: "审计状态仍为进行中。",
      },
      {
        id: "engagement",
        title: "审计委托书.pdf",
        icon: drive,
        domain: "共享云盘",
        belief: 24,
        note: "首次审计安排在下一季度。",
      },
      {
        id: "marketing",
        title: "trust-page · 新增 SOC 2 徽章",
        icon: git,
        domain: "代码仓库",
        belief: 33,
        note: "页面已经有徽章，缺少报告链接。",
      },
      {
        id: "check",
        title: "SEC-41 · 证据收集",
        icon: issue,
        domain: "项目管理",
        belief: 18,
        note: "目前只收集到六成控制项的证据。",
      },
      {
        id: "export",
        title: "合规状态导出.pdf",
        icon: drive,
        domain: "共享云盘",
        belief: 9,
        note: "审计报告尚未签发。",
      },
    ],
  },
  {
    name: "上线日期",
    question: "需要把上线时间改到三月吗？",
    sources: [
      {
        id: "plan",
        title: "第一季度上线计划",
        icon: wiki,
        domain: "内部知识库",
        belief: 64,
        note: "两项功能仍有延期风险。",
      },
      {
        id: "tasks",
        title: "REL-208 · 发布清单",
        icon: issue,
        domain: "项目管理",
        belief: 38,
        note: "大部分检查项已完成。",
      },
      {
        id: "chat",
        title: "#研发 · 支付迁移进度",
        icon: chat,
        domain: "研发频道",
        belief: 71,
        note: "迁移进度落后两周。",
      },
      {
        id: "pr",
        title: "payments · 迁移合并请求",
        icon: git,
        domain: "代码仓库",
        belief: 42,
        note: "代码已提交，测试通过。",
      },
      {
        id: "media",
        title: "媒体发布约定.pdf",
        icon: drive,
        domain: "共享云盘",
        belief: 33,
        note: "两家媒体已经约好二月发布。",
      },
      {
        id: "team",
        title: "#管理层 · 上线时间讨论",
        icon: chat,
        domain: "管理层频道",
        belief: 52,
        note: "负责人对发布时间仍有分歧。",
      },
    ],
  },
];

function Reading({ topic }: { topic: (typeof topics)[number] }) {
  const ref = useRef<HTMLElement>(null);
  const { sources, question } = topic;
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    const end = sources.length * 2;
    function update() {
      window.clearInterval(timer);
      if (media.matches) {
        setTick(end);
        return;
      }
      if (visible)
        timer = window.setInterval(() => {
          if (!ref.current?.matches(":focus-within")) setTick((t) => (t >= end + 5 ? 0 : t + 1));
        }, 800);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      update();
    });
    observer.observe(ref.current!);
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
      window.clearInterval(timer);
    };
  }, [sources]);
  const read = Math.floor(tick / 2);
  const shown = read >= sources.length ? sources : sources.slice(0, read);
  if (tick % 2 && read < sources.length) shown.push({ ...sources[read]!, belief: undefined });
  return <BeliefTrail ref={ref} sources={shown} question={question} expected={sources.length} />;
}
export function BeliefTrailBasic() {
  const [topic, setTopic] = useState(topics[0]!);
  return (
    <div className="mx-auto grid w-full max-w-[620px] min-w-0 gap-5">
      <div className="mx-auto flex max-w-full flex-wrap justify-center rounded-lg bg-foreground/5 p-0.5">
        {topics.map((t) => (
          <button
            type="button"
            key={t.name}
            aria-pressed={topic === t}
            onClick={() => setTopic(t)}
            className="h-6 cursor-pointer rounded-md border-0 bg-transparent px-2.5 text-xs whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:text-card-foreground aria-pressed:shadow-xs"
          >
            {t.name}
          </button>
        ))}
      </div>
      <Reading key={topic.name} topic={topic} />
    </div>
  );
}
