"use client";

/**
 * 父节点到各子节点的连接线：浅蓝正交折线，转角带圆弧。
 * 列宽随子树内容收缩，均匀列假设不成立，因此直接量取各列中心与父卡落点绘制。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useRef, useState } from "react";
import { AGENT_TREE_CONNECTOR_STROKE } from "./agent-tree.variants.js";

const FAN_HEIGHT = 28;
const FAN_RADIUS = 8;
const FAN_BUS = 15;

const buildFanPath = (x: number, mid: number) => {
  const dx = Math.sign(x - mid);
  // 直落或带两次圆角转弯的正交折线：竖直 -> 横移 -> 竖直落到子卡片顶
  if (Math.abs(x - mid) < 1) return `M ${mid} 0 V ${FAN_HEIGHT}`;
  return `M ${mid} 0 V ${FAN_BUS - FAN_RADIUS} Q ${mid} ${FAN_BUS} ${mid + dx * FAN_RADIUS} ${FAN_BUS} H ${
    x - dx * FAN_RADIUS
  } Q ${x} ${FAN_BUS} ${x} ${FAN_BUS + FAN_RADIUS} V ${FAN_HEIGHT}`;
};

interface FanGeometryData {
  width: number;
  stemX: number;
  centers: number[];
}

/** 在 branch 子树内量取父卡落点与各子列中心，坐标系为扇区容器 */
const measureFan = (svg: SVGSVGElement): FanGeometryData | null => {
  const wrap = svg.closest("[data-agent-tree-fanwrap]");
  const branch = svg.closest("[data-agent-tree-branch]");
  if (!wrap || !branch) return null;
  const row = wrap.querySelector("[data-agent-tree-row]");
  const cardWrap = branch.querySelector(":scope > [data-agent-tree-cardwrap]");
  if (!row || !cardWrap) return null;
  const rowRect = row.getBoundingClientRect();
  if (rowRect.width === 0) return null;
  const cardRect = cardWrap.getBoundingClientRect();
  const centers = Array.from(row.children).map((col) => {
    const rect = col.getBoundingClientRect();
    return rect.left - rowRect.left + rect.width / 2;
  });
  return {
    width: rowRect.width,
    stemX: cardRect.left - rowRect.left + cardRect.width / 2,
    centers,
  };
};

export const AgentTreeConnectorFan = ({
  childCount,
  className,
}: {
  childCount: number;
  className?: string;
}) => {
  const ref = useRef<SVGSVGElement>(null);
  const [geometry, setGeometry] = useState<FanGeometryData | null>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const next = measureFan(svg);
      setGeometry((prev) =>
        prev &&
        next &&
        Math.abs(prev.width - next.width) < 0.5 &&
        Math.abs(prev.stemX - next.stemX) < 0.5 &&
        prev.centers.every((x, index) => Math.abs(x - (next.centers[index] ?? 0)) < 0.5)
          ? prev
          : next,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    const wrap = svg.closest("[data-agent-tree-fanwrap]");
    const row = wrap?.querySelector("[data-agent-tree-row]");
    if (wrap) observer.observe(wrap);
    if (row) observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const width = geometry?.width ?? 0;
  const mid = geometry?.stemX ?? 0;
  const centers = geometry?.centers ?? [];

  return (
    <svg
      ref={ref}
      data-slot="agent-tree-connector"
      aria-hidden="true"
      width={width > 0 ? width : "100%"}
      height={FAN_HEIGHT}
      className={cn("block overflow-visible", className)}
    >
      {width > 0 && centers.length === childCount && (
        <FanGeometry count={childCount} mid={mid} centers={centers} />
      )}
    </svg>
  );
};

/** 扇形路径与分支点/落点圆节点：宽度量定后一次性画出 */
const FanGeometry = ({
  count,
  mid,
  centers,
}: {
  count: number;
  mid: number;
  centers: number[];
}) => {
  const dotClass = cn("fill-card", AGENT_TREE_CONNECTOR_STROKE);
  const indices = Array.from({ length: count }, (_, index) => index);
  return (
    <>
      {indices.map((index) => (
        <path
          key={index}
          d={buildFanPath(centers[index] ?? 0, mid)}
          fill="none"
          strokeWidth="1.5"
          className={AGENT_TREE_CONNECTOR_STROKE}
        />
      ))}
      {/* 分支点与落点的小圆节点 */}
      <circle cx={mid} cy={3} r="2.5" className={dotClass} strokeWidth="1.5" />
      {indices.map((index) => (
        <circle
          key={index}
          cx={centers[index] ?? 0}
          cy={FAN_HEIGHT - 1.5}
          r="2.5"
          className={dotClass}
          strokeWidth="1.5"
        />
      ))}
    </>
  );
};
