import type {
  AgentGalleryLabels,
  GalleryItem,
  GalleryKpiItem,
  GallerySharedFile,
} from "./agent-gallery.types.js";

export const AGC_MAX_VISIBLE_PANELS = 7;

export const DEFAULT_AGENT_GALLERY_LABELS: AgentGalleryLabels = {
  loading: "正在加载智能体画廊…",
  empty: "暂无可展示的智能体",
  error: "智能体画廊加载失败",
  retry: "重新加载",
  regionLabel: "智能体画廊",
  previousLabel: "上一个智能体",
  nextLabel: "下一个智能体",
  selectAgentAria: (name) => `切换到「${name}」智能体`,
  newAgentLabel: "新建智能体",
  triggerPrefix: "触发条件：",
  ownerPrefix: "负责人",
  defaultOwner: "林致远",
  defaultSyncedAgo: "3 分钟前",
  tabs: ["运行记录", "工具", "上下文", "设置"],
  searchPlaceholder: "搜索规则或关联文档…",
  filterLabel: "筛选",
  addRulePrefix: "添加规则约束，例如：",
  addContextLabel: "添加上下文",
};

export const DEFAULT_GALLERY_SPARKLINES: readonly (readonly number[])[] = [
  [18, 26, 23, 34, 41, 38, 52, 64],
  [88, 90, 91, 93, 92, 95, 96, 98],
  [12, 16, 19, 22, 28, 31, 36, 42],
  [14, 13, 11, 10, 9, 8, 6, 5],
];

export const DEFAULT_GALLERY_KPIS: readonly GalleryKpiItem[] = [
  { label: "运行次数", value: "1,284", points: DEFAULT_GALLERY_SPARKLINES[0] },
  { label: "成功率", value: "98.2%", points: DEFAULT_GALLERY_SPARKLINES[1] },
  { label: "节省工时", value: "42.5h", points: DEFAULT_GALLERY_SPARKLINES[2] },
  { label: "转人工", value: "3.4%", points: DEFAULT_GALLERY_SPARKLINES[3] },
];

export const DEFAULT_GALLERY_FILES: readonly GallerySharedFile[] = [
  { name: "业务处理标准手册.pdf", kind: "pdf", meta: "1.8 MB" },
  { name: "近期执行准确率样本.csv", kind: "csv", meta: "420 行" },
];

export interface GalleryVisibleSlot {
  item: GalleryItem;
  index: number;
  active: boolean;
  distance: number;
}

export interface GallerySparklineGeometry {
  path: string;
  endX: number;
  endY: number;
}

export const wrapGalleryIndex = (index: number, count: number): number => {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
};

export const resolveDefaultGalleryIndex = (count: number, defaultIndex?: number): number => {
  if (count <= 0) return 0;
  if (typeof defaultIndex === "number" && Number.isFinite(defaultIndex)) {
    return wrapGalleryIndex(Math.trunc(defaultIndex), count);
  }
  return Math.floor(count / 2);
};

export const buildVisibleGallerySlots = (
  items: readonly GalleryItem[],
  activeIndex: number,
): readonly GalleryVisibleSlot[] => {
  const total = items.length;
  if (total === 0) return [];
  const safeActive = wrapGalleryIndex(activeIndex, total);
  const visibleCount = Math.min(total, AGC_MAX_VISIBLE_PANELS);
  const leftCount = Math.floor((visibleCount - 1) / 2);
  const rightCount = visibleCount - 1 - leftCount;
  const slots: GalleryVisibleSlot[] = [];

  for (let offset = -leftCount; offset <= rightCount; offset += 1) {
    const index = wrapGalleryIndex(safeActive + offset, total);
    const item = items[index];
    if (item) {
      slots.push({ item, index, active: offset === 0, distance: Math.abs(offset) });
    }
  }
  return slots;
};

export const resolveGalleryKpis = (item: GalleryItem): readonly GalleryKpiItem[] => {
  const source = item.kpis && item.kpis.length > 0 ? item.kpis.slice(0, 4) : DEFAULT_GALLERY_KPIS;
  return source.map((kpi, idx) => ({
    ...kpi,
    points: kpi.points && kpi.points.length >= 2 ? kpi.points : DEFAULT_GALLERY_SPARKLINES[idx % 4],
  }));
};

export const resolveGalleryFiles = (item: GalleryItem): readonly GallerySharedFile[] =>
  item.files && item.files.length > 0 ? item.files : DEFAULT_GALLERY_FILES;

export const getGalleryOwnerInitial = (owner: string): string => {
  const trimmed = owner.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 1).toUpperCase() : "A";
};

export const AGC_SCREEN_EASE = [0.22, 1, 0.36, 1] as const;

export const buildAgcSlideMotion = (reducedMotion: boolean, delay: number) => ({
  initial: reducedMotion ? (false as const) : { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: reducedMotion ? 0 : 0.3,
    delay: reducedMotion ? 0 : delay,
    ease: AGC_SCREEN_EASE,
  },
});

export const buildAgcBadgeGrad = (colors: readonly [string, string]) => ({
  backgroundImage: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
});

export const buildGallerySparkline = (
  points: readonly number[],
  width = 48,
  height = 18,
): GallerySparklineGeometry => {
  const padX = 2.5;
  const padY = 3;
  const safe = points.length >= 2 ? points : [0, 1];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const span = max - min || 1;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = safe.map((val, idx) => {
    const x = padX + (innerW * idx) / (safe.length - 1);
    const y = padY + innerH - ((val - min) / span) * innerH;
    return [Number(x.toFixed(2)), Number(y.toFixed(2))] as const;
  });

  const path = coords.map(([x, y], idx) => `${idx === 0 ? "M" : "L"}${x} ${y}`).join(" ");
  const last = coords[coords.length - 1] ?? [width - padX, height / 2];
  return { path, endX: last[0], endY: last[1] };
};
