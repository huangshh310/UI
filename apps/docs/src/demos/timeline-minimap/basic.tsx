"use client";

/**
 * 示例：滚动联动的小地图 —— 一段九轮长对话，右侧轨道上的刻度条随视口
 * 阅读位置逐条点亮；点击刻度条平滑滚动到对应提问，悬停可预览提问摘要。
 * activeId 受控用法：滚动监听按 section 位置计算当前回合。
 */
import { TimelineMinimap } from "@matt-ui/ui";
import { useRef, useState } from "react";
import type React from "react";

/** 一轮对话：用户提问 + 一段简短的助手答复 */
interface Turn {
  id: string;
  prompt: string;
  reply: string;
}

const TURNS: Turn[] = [
  {
    id: "t1",
    prompt: "把登录页改成深色优先的设计，保留现有表单逻辑",
    reply: "已调整配色令牌与卡片层级，表单校验逻辑未动。",
  },
  {
    id: "t2",
    prompt: "给侧边栏加上折叠动画，注意不要影响键盘导航",
    reply: "折叠过渡 220ms，roving tabindex 与焦点环保持不变。",
  },
  {
    id: "t3",
    prompt: "搜索框的防抖好像失效了，输入快的时候请求还是连续发出",
    reply: "定位到 effect 依赖漏掉了 delay，已修复并补了 300ms 断言。",
  },
  {
    id: "t4",
    prompt: "把表格的空状态换成插画版本，文案语气轻松一点",
    reply: "空状态已替换，插画在深色模式下自动切换为暗色版本。",
  },
  {
    id: "t5",
    prompt: "这次改动帮我跑一遍完整测试，失败的列出来",
    reply: "312 个测试全部通过，其中 4 个慢测试耗时超过 2 秒。",
  },
  {
    id: "t6",
    prompt: "对比一下重构前后的包体积，做个简单总结",
    reply: "主包减少 18%，最大降幅来自移除了重复引入的日期库。",
  },
  {
    id: "t7",
    prompt: "api 模块的错误处理统一成 Result 风格，别再用 try/catch 满天飞",
    reply: "已收敛为 Result 返回，共改造 23 个调用点。",
  },
  {
    id: "t8",
    prompt: "加一个命令面板，能模糊搜索所有页面和最近操作",
    reply: "命令面板已接入，⌘K 唤起，最近操作按时间倒排。",
  },
  {
    id: "t9",
    prompt: "收尾：更新 changelog，把这次会话的改动整理成发布说明",
    reply: "changelog 已按 feat/fix/perf 分组整理完毕。",
  },
];

/** 单个回合的视觉块：用户提问 + 助手答复，data-turn-id 供滚动定位 */
const TurnBlock = ({ turn }: { turn: Turn }) => (
  <section data-turn-id={turn.id} className="flex flex-col gap-2.5 scroll-mt-3">
    <div className="self-end rounded-2xl rounded-br-md border border-solid border-border bg-secondary/70 px-3.5 py-2 text-sm leading-6 text-foreground dark:border-white/10">
      {turn.prompt}
    </div>
    <div className="flex flex-col gap-1.5 self-start">
      <p className="m-0 text-sm leading-6 text-muted-foreground">{turn.reply}</p>
      <p className="m-0 font-mono text-[11px] leading-5 text-muted-foreground/70">
        已更新 3 个文件 · 耗时 42s
      </p>
    </div>
  </section>
);

/** 对话滚动视口：纯滚动容器，tabIndex 保证键盘用户可滚动 */
const ChatViewport = ({
  ref,
  onScroll,
}: {
  ref: React.RefObject<HTMLDivElement | null>;
  onScroll: () => void;
}) => (
  <div
    ref={ref}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器可聚焦是本项目无障碍硬性约定
    tabIndex={0}
    onScroll={onScroll}
    className="flex h-80 flex-col gap-5 overflow-y-auto rounded-xl border border-solid border-border bg-card/60 px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/10"
  >
    {TURNS.map((turn) => (
      <TurnBlock key={turn.id} turn={turn} />
    ))}
  </div>
);

export default function TimelineMinimapScrollSyncDemo() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState(TURNS[0]?.id);

  /** 视口滚动时按回合块位置推算当前阅读位置（受控 activeId 的数据源） */
  const handleScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const probe = viewport.getBoundingClientRect().top + viewport.clientHeight * 0.3;
    let current = TURNS[0]?.id;
    for (const el of Array.from(viewport.querySelectorAll<HTMLElement>("[data-turn-id]"))) {
      if (el.getBoundingClientRect().top <= probe) current = el.dataset.turnId;
    }
    setActiveId((prev) => (prev === current ? prev : current));
  };

  /** 点击刻度条：平滑滚动到对应回合块（减弱动效偏好在系统层已关闭平滑） */
  const handleSelect = (id: string) => {
    viewportRef.current
      ?.querySelector(`[data-turn-id="${id}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const items = TURNS.map((turn) => ({ id: turn.id, preview: turn.prompt }));

  return (
    <div className="relative w-full max-w-xl">
      <ChatViewport ref={viewportRef} onScroll={handleScroll} />
      <TimelineMinimap
        items={items}
        activeId={activeId}
        onSelect={handleSelect}
        className="absolute right-[-36px] inset-y-3"
      />
    </div>
  );
}
