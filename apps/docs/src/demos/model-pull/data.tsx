import type {
  ModelPullData,
  ModelPullPhase,
  PullLayer,
  PullLayerStatus,
  PullModel,
} from "@matt-ui/motion";
import { QwenIcon } from "../_shared/ai-brand-icons";

export const PULL_MODEL: PullModel = {
  name: "Qwen 2.5 14B Instruct",
  detail: "Q4_K_M · 9.0 GB · GGUF",
  icon: <QwenIcon className="size-4" />,
};

const GB = 1024 * 1024 * 1024;
const MB = 1024 * 1024;

function resolveShardStatus(
  phase: ModelPullPhase,
  shardIdx: number,
  fail: boolean,
): PullLayerStatus {
  if (fail && phase === "failed") return "failed";
  if (phase === "pulling") return shardIdx === 0 ? "done" : shardIdx === 1 ? "pulling" : "waiting";
  if (phase === "verifying") return "verifying";
  return "done";
}

const STATIC_LAYERS: PullLayer[] = [
  {
    id: "tok",
    label: "Tokenizer",
    kind: "tokenizer",
    size: 17.2 * MB,
    done: 17.2 * MB,
    status: "done",
  },
  {
    id: "tpl",
    label: "Chat Template",
    kind: "template",
    size: 4.8 * MB,
    done: 4.8 * MB,
    status: "done",
  },
  {
    id: "lic",
    label: "License",
    kind: "license",
    size: 11.4 * 1024,
    done: 11.4 * 1024,
    status: "done",
  },
];

export function buildPullLayers(phase: ModelPullPhase, progress = 0.62): PullLayer[] {
  const s1 = 3.2 * GB;
  const s2 = 3.1 * GB;
  const s3 = 2.68 * GB;
  const done2 = phase === "pulling" ? s2 * progress : phase === "failed" ? s2 * 0.42 : s2;
  const done3 = phase === "pulling" || phase === "failed" ? 0 : s3;
  return [
    {
      id: "w1",
      label: "权重分片",
      part: "1 / 3",
      kind: "weights",
      size: s1,
      done: s1,
      status: resolveShardStatus(phase, 0, false),
    },
    {
      id: "w2",
      label: "权重分片",
      part: "2 / 3",
      kind: "weights",
      size: s2,
      done: done2,
      status: resolveShardStatus(phase, 1, true),
    },
    {
      id: "w3",
      label: "权重分片",
      part: "3 / 3",
      kind: "weights",
      size: s3,
      done: done3,
      status: resolveShardStatus(phase, 2, false),
    },
    ...STATIC_LAYERS,
  ];
}

export function buildPullData(
  phase: ModelPullPhase,
  progress = 0.62,
  loaded = 0.68,
): ModelPullData {
  return {
    model: PULL_MODEL,
    layers: buildPullLayers(phase, progress),
    phase,
    speed: phase === "pulling" ? 164 * 1024 * 1024 : undefined,
    eta: phase === "pulling" ? Math.max(2, Math.round((1 - progress) * 32)) : undefined,
    loaded: phase === "loading" ? loaded : undefined,
    failureReason: phase === "failed" ? "分片 2/3 摘要不匹配" : undefined,
  };
}

export interface LocalDaemonJob {
  repo: string;
  quantization: string;
  state: ModelPullPhase;
  bytesPerSecond: number;
  etaSeconds: number;
  files: { sha: string; name: string; kind: PullLayer["kind"]; total: number; written: number }[];
}

export const DAEMON_PULL_JOB: LocalDaemonJob = {
  repo: "deepseek-r1:14b",
  quantization: "Q4_K_M · GGUF",
  state: "pulling",
  bytesPerSecond: 192 * 1024 * 1024,
  etaSeconds: 14,
  files: [
    {
      sha: "sha256:01",
      name: "Model Weights (1/2)",
      kind: "weights",
      total: 4.5 * GB,
      written: 4.5 * GB,
    },
    {
      sha: "sha256:02",
      name: "Model Weights (2/2)",
      kind: "weights",
      total: 4.1 * GB,
      written: 2.7 * GB,
    },
    {
      sha: "sha256:03",
      name: "Tokenizer",
      kind: "tokenizer",
      total: 14 * MB,
      written: 14 * MB,
    },
  ],
};

export function toModelPullData(job: LocalDaemonJob): ModelPullData {
  return {
    model: { name: job.repo, detail: job.quantization },
    phase: job.state,
    speed: job.bytesPerSecond,
    eta: job.etaSeconds,
    layers: job.files.map((file) => ({
      id: file.sha,
      label: file.name,
      kind: file.kind,
      size: file.total,
      done: file.written,
    })),
  };
}
