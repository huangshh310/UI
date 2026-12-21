/**
 * EmojiField 的纯函数几何模型：全局整数六边形蜂窝排布、搜索过滤、方向键近邻查找与默认文案。
 */
import type {
  EmojiFieldData,
  EmojiFieldGlyph,
  EmojiFieldGroup,
  EmojiFieldLabels,
  EmojiFieldProps,
} from "./emoji-field.types.js";

export const DEFAULT_EMOJI_FIELD_LABELS: EmojiFieldLabels = {
  searchPlaceholder: "搜索符号与表情",
  groupsAriaLabel: "表情与符号分组",
  fieldRoleDescription: "符号球面选区",
  fieldAriaLabel: (name, group) => `${name}，${group}；方向键切换，回车插入`,
  foundCount: (count) => `${count} 项匹配`,
  nothingFound: "未找到匹配项",
  empty: "暂无可选表情或符号",
  messagePlaceholder: "输入消息",
  messageAriaLabel: "消息内容",
  send: "发送",
};

export interface EfFieldNode {
  key: string;
  glyph: EmojiFieldGlyph;
  group: EmojiFieldGroup;
  x: number;
  y: number;
}

export const EF_CELL_STEP = 48;
const EF_ROW_STEP = EF_CELL_STEP * (Math.sqrt(3) / 2);

// 从六边形环顶点 (-ring, ring) 出发，沿 6 条边顺次环绕一周的轴向步进向量
const HEX_RING_DIRS: ReadonlyArray<[number, number]> = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

const axialToPixel = (q: number, r: number): { x: number; y: number } => ({
  x: EF_CELL_STEP * (q + r / 2),
  y: EF_ROW_STEP * r,
});

const generateHexSpiralAxial = (count: number): Array<[number, number]> => {
  if (count <= 0) return [];
  const coords: Array<[number, number]> = [[0, 0]];
  let ring = 1;
  while (coords.length < count) {
    let q = -ring;
    let r = ring;
    for (let dir = 0; dir < 6 && coords.length < count; dir += 1) {
      const step = HEX_RING_DIRS[dir];
      if (!step) continue;
      for (let i = 0; i < ring && coords.length < count; i += 1) {
        coords.push([q, r]);
        q += step[0];
        r += step[1];
      }
    }
    ring += 1;
  }
  return coords;
};

const computeClusterRadius = (itemCount: number): number => {
  let radius = 0;
  let cap = 1;
  while (cap < itemCount) {
    radius += 1;
    cap += 6 * radius;
  }
  return radius;
};

const computeClusterAxialCenter = (groupIndex: number, spacing: number): [number, number] => {
  const spiral = generateHexSpiralAxial(groupIndex + 1);
  const [cq, cr] = spiral[groupIndex] ?? [0, 0];
  return [cq * spacing, cr * spacing];
};

export const buildEfFieldNodes = (groups: EmojiFieldGroup[]): EfFieldNode[] => {
  const maxRadius = groups.reduce(
    (acc, group) => Math.max(acc, computeClusterRadius(group.items.length)),
    1,
  );
  const clusterSpacing = maxRadius * 2 + 1;
  const nodes: EfFieldNode[] = [];

  groups.forEach((group, groupIndex) => {
    const [baseQ, baseR] = computeClusterAxialCenter(groupIndex, clusterSpacing);
    const localCoords = generateHexSpiralAxial(group.items.length);
    group.items.forEach((glyph, idx) => {
      const [dq, dr] = localCoords[idx] ?? [0, 0];
      const pt = axialToPixel(baseQ + dq, baseR + dr);
      nodes.push({
        key: `${group.id}:${glyph.id}`,
        glyph,
        group,
        x: pt.x,
        y: pt.y,
      });
    });
  });
  return nodes;
};

const matchesGlyphQuery = (
  glyph: EmojiFieldGlyph,
  group: EmojiFieldGroup,
  lower: string,
): boolean =>
  glyph.name.toLowerCase().includes(lower) ||
  glyph.char.toLowerCase().includes(lower) ||
  group.label.toLowerCase().includes(lower) ||
  Boolean(glyph.keywords?.some((kw) => kw.toLowerCase().includes(lower)));

export const buildEfSearchNodes = (groups: EmojiFieldGroup[], query: string): EfFieldNode[] => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];
  const matched: Array<{ glyph: EmojiFieldGlyph; group: EmojiFieldGroup }> = [];
  for (const group of groups) {
    for (const glyph of group.items) {
      if (matchesGlyphQuery(glyph, group, trimmed)) matched.push({ glyph, group });
    }
  }
  const coords = generateHexSpiralAxial(matched.length);
  return matched.map((item, idx) => {
    const [q, r] = coords[idx] ?? [0, 0];
    const pt = axialToPixel(q, r);
    return {
      key: `search:${item.group.id}:${item.glyph.id}`,
      glyph: item.glyph,
      group: item.group,
      x: pt.x,
      y: pt.y,
    };
  });
};

export const findEfNearestNode = (
  nodes: EfFieldNode[],
  x: number,
  y: number,
): EfFieldNode | null => {
  let best: EfFieldNode | null = null;
  let bestDistSq = Number.POSITIVE_INFINITY;
  for (const node of nodes) {
    const dx = node.x - x;
    const dy = node.y - y;
    const distSq = dx * dx + dy * dy;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      best = node;
    }
  }
  return best;
};

const ARROW_VECTORS: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};

export const findEfNeighborNode = (
  nodes: EfFieldNode[],
  current: EfFieldNode,
  key: string,
): EfFieldNode | null => {
  const vec = ARROW_VECTORS[key];
  if (!vec) return null;
  const [vx, vy] = vec;
  let best: EfFieldNode | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const node of nodes) {
    if (node.key === current.key) continue;
    const dx = node.x - current.x;
    const dy = node.y - current.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) continue;
    const dot = (dx * vx + dy * vy) / dist;
    if (dot < 0.45) continue;
    const score = dist / dot;
    if (score < bestScore) {
      bestScore = score;
      best = node;
    }
  }
  return best;
};

export const resolveEfInitialNode = (
  nodes: EfFieldNode[],
  initialGlyphId?: string,
  initialGroupId?: string,
): EfFieldNode | null => {
  if (initialGlyphId) {
    const byGlyph = nodes.find((node) => node.glyph.id === initialGlyphId);
    if (byGlyph) return byGlyph;
  }
  if (initialGroupId) {
    const byGroup = nodes.find((node) => node.group.id === initialGroupId);
    if (byGroup) return byGroup;
  }
  return nodes[0] ?? null;
};

export const resolveEfConfig = (props: EmojiFieldProps) => {
  const base: Partial<EmojiFieldData> = props.data ?? {};
  return {
    groups: props.groups ?? base.groups ?? [],
    defaultDraft: props.defaultDraft ?? base.draft ?? "",
    initialGroupId: props.initialGroupId ?? base.initialGroupId,
    initialGlyphId: props.initialGlyphId ?? base.initialGlyphId,
    labels: { ...DEFAULT_EMOJI_FIELD_LABELS, ...props.labels },
  };
};

export const insertEfAtCursor = (
  input: HTMLInputElement | null,
  current: string,
  char: string,
  useCaret: boolean,
): { next: string; caret: number } => {
  if (!useCaret || !input || input.selectionStart === null || input.selectionEnd === null) {
    return { next: `${current}${char}`, caret: current.length + char.length };
  }
  const start = input.selectionStart;
  const end = input.selectionEnd;
  return {
    next: `${current.slice(0, start)}${char}${current.slice(end)}`,
    caret: start + char.length,
  };
};

export const pickEfDivProps = (props: EmojiFieldProps) => {
  const {
    data: _d,
    groups: _g,
    draft: _dr,
    defaultDraft: _dd,
    initialGroupId: _ig,
    initialGlyphId: _il,
    showSearch: _ss,
    showComposer: _sc,
    fieldHeight: _fh,
    disabled: _dis,
    readOnly: _ro,
    error: _err,
    labels: _lb,
    handleRef: _hr,
    onPick: _op,
    onCenterChange: _oc,
    onDraftChange: _od,
    onSend: _os,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
