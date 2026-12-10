"use client";

import { Sortable } from "@matt-ui/motion";
import { ArrowRightLeft } from "lucide-react";
import { useState } from "react";

interface LaneCard {
  id: string;
  title: string;
  badge?: string;
}

interface Lane {
  id: string;
  title: string;
  cards: LaneCard[];
}

const INITIAL_LANES: Lane[] = [
  {
    id: "todo",
    title: "待排期",
    cards: [
      { id: "t1", title: "令牌覆盖率巡检", badge: "P1" },
      { id: "t2", title: "暗色主题对比度回归", badge: "P0" },
    ],
  },
  {
    id: "doing",
    title: "进行中",
    cards: [
      { id: "d1", title: "网格排序拖拽落点", badge: "P0" },
      { id: "d2", title: "键盘换位跨行步进", badge: "P1" },
    ],
  },
  {
    id: "done",
    title: "已完成",
    cards: [{ id: "f1", title: "弹簧落位动效调优", badge: "P2" }],
  },
];

/** 组内排序：按新 id 顺序重排该泳道卡片，外部传入的未知 id 会被过滤 */
function reorderLaneCards(lanes: Lane[], laneId: string, cardIds: string[]): Lane[] {
  return lanes.map((lane) => {
    if (lane.id !== laneId) return lane;
    const cardMap = new Map(lane.cards.map((card) => [card.id, card]));
    return {
      ...lane,
      cards: cardIds.map((id) => cardMap.get(id)).filter((card) => card !== undefined),
    };
  });
}

/** 跨组移动：把卡片从所在泳道追加到下一泳道末尾（拖拽不支持跨容器时的降级交互） */
function moveCardToNextLane(lanes: Lane[], laneId: string, cardId: string): Lane[] {
  const index = lanes.findIndex((lane) => lane.id === laneId);
  const target = lanes[index + 1];
  const source = lanes[index];
  const card = source?.cards.find((item) => item.id === cardId);
  if (!source || !target || !card) return lanes;
  return lanes.map((lane) => {
    if (lane.id === laneId) {
      return { ...lane, cards: lane.cards.filter((item) => item.id !== cardId) };
    }
    if (lane.id === target.id) {
      return { ...lane, cards: [...lane.cards, card] };
    }
    return lane;
  });
}

interface LaneSectionProps {
  lane: Lane;
  hasNextLane: boolean;
  onCardOrder: (cardIds: string[]) => void;
  onMoveCard: (cardId: string) => void;
}

function LaneSection({ lane, hasNextLane, onCardOrder, onMoveCard }: LaneSectionProps) {
  return (
    <section className="rounded-2xl border border-solid border-border/80 bg-card p-2 dark:border-white/12">
      <header className="flex items-center justify-between px-2 pb-1">
        <h3 className="m-0 font-sans text-xs font-semibold text-muted-foreground">{lane.title}</h3>
        <span className="font-mono text-[10px] text-muted-foreground">组内可拖 · 组间用按钮</span>
      </header>
      <Sortable
        ariaLabel={`${lane.title}卡片排序`}
        variant="cards"
        density="compact"
        items={lane.cards.map((card) => ({
          id: card.id,
          title: card.title,
          badge: card.badge,
          actions: hasNextLane ? (
            <button
              type="button"
              aria-label={`将「${card.title}」移动到下一组`}
              className="appearance-none inline-flex size-4 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:text-signal"
              onClick={() => onMoveCard(card.id)}
            >
              <ArrowRightLeft className="size-3" />
            </button>
          ) : undefined,
        }))}
        value={lane.cards.map((card) => card.id)}
        onValueChange={onCardOrder}
      />
    </section>
  );
}

export default function SortableNestedDemo() {
  const [lanes, setLanes] = useState(INITIAL_LANES);
  const [laneOrder, setLaneOrder] = useState(lanes.map((lane) => lane.id));

  const laneMap = new Map(lanes.map((lane) => [lane.id, lane]));
  const orderedLanes = laneOrder
    .map((id) => laneMap.get(id))
    .filter((lane): lane is Lane => Boolean(lane));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Sortable
        ariaLabel="泳道排序"
        variant="divided"
        density="compact"
        items={orderedLanes.map((lane) => ({
          id: lane.id,
          title: lane.title,
          badge: `${lane.cards.length} 项`,
        }))}
        value={laneOrder}
        onValueChange={setLaneOrder}
      />
      {orderedLanes.map((lane, index) => (
        <LaneSection
          key={lane.id}
          lane={lane}
          hasNextLane={index < orderedLanes.length - 1}
          onCardOrder={(ids) => setLanes((prev) => reorderLaneCards(prev, lane.id, ids))}
          onMoveCard={(cardId) => setLanes((prev) => moveCardToNextLane(prev, lane.id, cardId))}
        />
      ))}
    </div>
  );
}
