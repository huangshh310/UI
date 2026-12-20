import type { ModelPullPhase, PullLayer, PullLayerStatus } from "./model-pull.types.js";

export function formatBytes(bytes: number): string {
  const safe = Math.max(0, bytes);
  if (safe < 1024) return `${Math.round(safe)} B`;
  if (safe < 1024 ** 2) return `${(safe / 1024).toFixed(1)} KB`;
  if (safe < 1024 ** 3) return `${Math.round(safe / 1024 ** 2)} MB`;
  return `${(safe / 1024 ** 3).toFixed(1)} GB`;
}

export function formatSpeed(bytesPerSec: number): string {
  const safe = Math.max(0, bytesPerSec);
  if (safe >= 1024 ** 3) return `${(safe / 1024 ** 3).toFixed(1)} GB/s`;
  if (safe >= 1024 ** 2) return `${Math.round(safe / 1024 ** 2)} MB/s`;
  return `${Math.round(safe / 1024)} KB/s`;
}

export function formatEta(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function resolveLayerStatus(layer: PullLayer, phase: ModelPullPhase): PullLayerStatus {
  if (layer.status) return layer.status;
  if (phase === "ready" || phase === "loading") return "done";
  if (layer.done >= layer.size && layer.size > 0) return "done";
  if (phase === "failed") return "failed";
  if (phase === "verifying") return "verifying";
  return layer.done > 0 ? "pulling" : "waiting";
}

export function computePullTotals(layers: readonly PullLayer[], phase: ModelPullPhase, loaded = 0) {
  const totalBytes = layers.reduce((acc, l) => acc + Math.max(0, l.size), 0);
  const doneBytes = layers.reduce((acc, l) => acc + Math.min(l.size, Math.max(0, l.done)), 0);
  const pullPct = totalBytes > 0 ? Math.round((doneBytes / totalBytes) * 100) : 0;
  const loadPct = Math.round(Math.max(0, Math.min(1, loaded)) * 100);
  const verifiedCount = layers.filter((l) => resolveLayerStatus(l, phase) === "done").length;

  return { totalBytes, doneBytes, pullPct, loadPct, verifiedCount };
}
