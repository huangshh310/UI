"use client";

/**
 * 示例：stripMap 热路径直写 —— 自动播放的滚动巡检。高亮更新完全绕过 React：
 * 巡检循环直接写刻度条的 dataset.active，播放过程中组件树零重渲染。
 * 与受控 activeId 用法对比：这里没有传递 activeId，也没有任何播放状态进 React state。
 */
import { TimelineMinimap } from "@matt-ui/ui";
import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";

const PROMPTS = [
  "先通读一遍项目结构，告诉我哪些模块耦合最重",
  "把 user 服务的数据库访问抽成 repository 层",
  "repository 层的单元测试补齐，mock 掉数据库",
  "接口返回的分页格式统一成 cursor 风格",
  "前端的列表页适配新的分页格式",
  "加一个按状态过滤的下拉，状态枚举从后端同步",
  "过滤条件和分页同时用的时候有 bug，排查一下",
  "写个脚本迁移历史数据的分页游标",
  "全部收尾，跑一遍端到端测试确认无回归",
];

const REPLY = "已完成该步骤，改动与验证结果见上方工作区。";

/** 渲染回合块的极简骨架：只保留提问文本，突出导航行为本身 */
const Skeleton = ({ id, prompt }: { id: string; prompt: string }) => (
  <section data-turn-id={id} className="flex flex-col gap-2 scroll-mt-3">
    <div className="self-end rounded-2xl rounded-br-md border border-solid border-border bg-secondary/70 px-3 py-1.5 text-[13px] leading-6 text-foreground dark:border-white/10">
      {prompt}
    </div>
    <p className="m-0 self-start text-[13px] leading-6 text-muted-foreground">{REPLY}</p>
  </section>
);

/** 自动巡检控制器：每 1.2s 推进一个回合——滚动与高亮都是命令式 DOM 操作 */
const useAutoPatrol = (
  viewportRef: React.RefObject<HTMLDivElement | null>,
  stripMap: Map<string, HTMLElement>,
  items: readonly { id: string; preview: string }[],
  playing: boolean,
) => {
  const cursorRef = useRef(0);
  useEffect(() => {
    if (!playing) return;
    const step = () => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const index = cursorRef.current % items.length;
      const id = items[index]?.id ?? "";
      viewport
        .querySelector(`[data-turn-id="${id}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      // 直写高亮：遍历注册表翻转 data-active，全程无 React 参与
      for (const [key, tick] of stripMap) {
        const next = key === id ? "true" : "false";
        if (tick.dataset.active !== next) tick.dataset.active = next;
      }
      cursorRef.current = index + 1;
    };
    step();
    const timer = window.setInterval(step, 1200);
    return () => window.clearInterval(timer);
    // items/stripMap 都是稳定引用，playing 是唯一真正的依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);
};

/** 巡检滚动视口：纯滚动容器，tabIndex 保证键盘用户可滚动 */
const PatrolViewport = ({
  ref,
  items,
}: {
  ref: React.RefObject<HTMLDivElement | null>;
  items: readonly { id: string; preview: string }[];
}) => (
  <div
    ref={ref}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器可聚焦是本项目无障碍硬性约定
    tabIndex={0}
    className="flex h-72 flex-col gap-4 overflow-y-auto rounded-xl border border-solid border-border bg-card/60 px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/10"
  >
    {items.map((item) => (
      <Skeleton key={item.id} id={item.id} prompt={item.preview} />
    ))}
  </div>
);

export default function TimelineMinimapStripMapDemo() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(true);

  // stripMap 在组件生命周期内稳定：刻度条的注册表，直写高亮的通道
  const stripMap = useMemo(() => new Map<string, HTMLElement>(), []);
  const items = useMemo(() => PROMPTS.map((prompt, i) => ({ id: `s${i}`, preview: prompt })), []);
  useAutoPatrol(viewportRef, stripMap, items, playing);

  return (
    <div className="relative w-full max-w-xl">
      <div className="mb-2 flex items-center gap-2">
        <button
          type="button"
          aria-pressed={playing}
          onClick={() => setPlaying((v) => !v)}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-card px-2.5 font-sans text-[11px] font-medium text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12"
        >
          {playing ? (
            <Pause aria-hidden="true" className="size-3" />
          ) : (
            <Play aria-hidden="true" className="size-3" />
          )}
          {playing ? "暂停巡检" : "继续巡检"}
        </button>
        <span className="font-mono text-[11px] text-muted-foreground">
          高亮路径：dataset 直写 · 零重渲染
        </span>
      </div>
      <PatrolViewport ref={viewportRef} items={items} />
      <TimelineMinimap
        items={items}
        stripMap={stripMap}
        className="absolute right-[-36px] bottom-3 h-60"
      />
    </div>
  );
}
