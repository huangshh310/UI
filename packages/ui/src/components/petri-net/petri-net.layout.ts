import type { PetriPlace, PetriTransition } from "./petri-net.types.js";

export const petriCardWidth = 170;
export const petriCardHeight = 94;
const columnPitch = 130;
const rowPitch = 116;

export interface PetriPoint {
  x: number;
  y: number;
}

interface PetriArc {
  step: string;
  path: string;
  phase: "starting" | "sending";
  place: string;
}

export interface PetriLayout {
  width: number;
  height: number;
  center: (node: PetriPlace | PetriTransition) => PetriPoint;
  byId: Map<string, PetriPlace>;
  arcs: PetriArc[];
}

function petriBend(from: PetriPoint, to: PetriPoint) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (!dy || !dx) return `M${from.x} ${from.y} L${to.x} ${to.y}`;
  const mid = (from.x + to.x) / 2;
  const radius = Math.min(8, Math.abs(dx / 2), Math.abs(dy / 2));
  const rx = radius * Math.sign(dx);
  const ry = radius * Math.sign(dy);
  return `M${from.x} ${from.y} H${mid - rx} Q${mid} ${from.y} ${mid} ${from.y + ry} V${to.y - ry} Q${mid} ${to.y} ${mid + rx} ${to.y} H${to.x}`;
}

function petriDetour(from: PetriPoint, to: PetriPoint, y: number, offset: number) {
  const lane = y + (offset > 0 ? 1 : -1) * (rowPitch / 2);
  const inset = Math.sign(to.x - from.x) * 10;
  return `M${from.x} ${from.y} h${inset} V${lane} H${to.x - inset} V${to.y} H${to.x}`;
}

function petriPath(place: PetriPoint, step: PetriPoint, input: boolean, paired: boolean) {
  const dx = step.x - place.x;
  const dy = step.y - place.y;
  const offset = paired ? (input ? -7 : 7) : 0;
  const side = Math.sign(dx);
  const vertical = Math.abs(dx) < petriCardWidth / 2 + 20;
  const placeEdge = vertical
    ? { x: place.x + offset, y: place.y + (dy > 0 ? 40 : -18) }
    : { x: place.x + side * 18, y: place.y + offset };
  const stepEdge = vertical
    ? { x: step.x + offset, y: step.y - Math.sign(dy) * (petriCardHeight / 2 + 5) }
    : { x: step.x - side * (petriCardWidth / 2 + 5), y: step.y + offset };
  const from = input ? placeEdge : stepEdge;
  const to = input ? stepEdge : placeEdge;
  // 跨列的回边沿行间空隙绕过中间的步骤卡片。
  if (!dy && Math.abs(dx) > columnPitch) {
    return petriDetour(from, to, place.y, offset);
  }
  return petriBend(from, to);
}

function petriArcs(
  transitions: readonly PetriTransition[],
  places: Map<string, PetriPlace>,
  center: (point: PetriPlace | PetriTransition) => PetriPoint,
) {
  const arcs: PetriArc[] = [];
  for (const step of transitions) {
    const inputs = new Set(step.inputs);
    const outputs = new Set(step.outputs);
    const connect = (id: string, input: boolean) => {
      const place = places.get(id);
      if (!place) return;
      const paired = inputs.has(id) && outputs.has(id);
      arcs.push({
        step: step.id,
        place: id,
        path: petriPath(center(place), center(step), input, paired),
        phase: input ? "starting" : "sending",
      });
    };
    for (const id of inputs) connect(id, true);
    for (const id of outputs) connect(id, false);
  }
  return arcs;
}

export function buildPetriLayout(
  places: readonly PetriPlace[],
  transitions: readonly PetriTransition[],
): PetriLayout {
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  const include = (node: PetriPlace | PetriTransition, halfWidth: number) => {
    left = Math.min(left, node.col * columnPitch - halfWidth);
    right = Math.max(right, node.col * columnPitch + halfWidth);
    top = Math.min(top, node.row * rowPitch - 64);
    bottom = Math.max(bottom, node.row * rowPitch + 64);
  };
  for (const place of places) include(place, 48);
  for (const step of transitions) include(step, petriCardWidth / 2 + 12);
  const center = (node: PetriPlace | PetriTransition) => ({
    x: node.col * columnPitch - left,
    y: node.row * rowPitch - top,
  });
  const byId = new Map(places.map((place) => [place.id, place]));
  return {
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
    center,
    byId,
    arcs: petriArcs(transitions, byId, center),
  };
}
