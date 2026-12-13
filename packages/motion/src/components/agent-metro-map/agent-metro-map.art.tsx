import { motion } from "motion/react";

function hashId(id: string): number {
  let seed = 5381;
  for (let i = 0; i < id.length; i++) seed = (seed * 33) ^ id.charCodeAt(i);
  return seed >>> 0;
}

export function MetroPixelMark(props: { id: string; color: string; size?: number }) {
  const seed = hashId(props.id);
  const size = props.size ?? 14;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 15 15"
      className="shrink-0 fill-current"
      style={{ color: props.color }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={(i % 3) * 5 + 1}
          y={Math.floor(i / 3) * 5 + 1}
          width="3.4"
          height="3.4"
          rx="0.7"
          opacity={(seed >> i) & 1 ? 1 : 0.24}
        />
      ))}
    </svg>
  );
}

export function MetroTrain(props: {
  id: string;
  x: number;
  y: number;
  color: string;
  dimmed: boolean;
  reduced: boolean;
}) {
  const seed = hashId(props.id);
  return (
    <motion.g
      initial={false}
      animate={{ x: props.x, y: props.y, opacity: props.dimmed ? 0.2 : 1 }}
      transition={props.reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }}
    >
      <rect
        x={-9.5}
        y={-9.5}
        width={19}
        height={19}
        rx={5}
        fill="var(--ui-card)"
        stroke={props.color}
        strokeWidth={1.2}
        strokeOpacity={0.45}
      />
      <rect x={-9} y={-9} width={18} height={18} rx={4.5} fill={props.color} fillOpacity={0.14} />
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={-5.2 + (i % 3) * 3.8}
          y={-5.2 + Math.floor(i / 3) * 3.8}
          width={2.7}
          height={2.7}
          rx={0.55}
          fill={props.color}
          opacity={(seed >> i) & 1 ? 1 : 0.25}
        />
      ))}
    </motion.g>
  );
}
