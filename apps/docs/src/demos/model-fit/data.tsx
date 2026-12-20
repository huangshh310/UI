import type { FitMachine, FitModel, ModelFitData } from "@matt-ui/motion";
import {
  AppleIcon,
  DeepSeekIcon,
  GemmaIcon,
  MetaIcon,
  MistralIcon,
  QwenIcon,
} from "../_shared/ai-brand-icons";

export const FIT_MACHINE: FitMachine = {
  name: "MacBook Pro · M3 Max",
  detail: "36 GB 统一内存",
  total: 36,
  free: 28,
  icon: <AppleIcon className="size-4" />,
};

export const FIT_MODELS: FitModel[] = [
  {
    id: "llama-3.1-8b",
    name: "Llama 3.1",
    params: 8,
    context: "8B · 128k 上下文",
    icon: <MetaIcon className="size-4" />,
    sizes: { Q4: 4.9, Q5: 5.7, Q8: 8.5, F16: 16.1 },
  },
  {
    id: "qwen-2.5-14b",
    name: "Qwen 2.5",
    params: 14,
    context: "14B · 128k 上下文",
    icon: <QwenIcon className="size-4" />,
    sizes: { Q4: 9.0, Q5: 10.5, Q8: 15.7, F16: 29.4 },
  },
  {
    id: "mistral-small-24b",
    name: "Mistral Small 3",
    params: 24,
    context: "24B · 32k 上下文",
    icon: <MistralIcon className="size-4" />,
    sizes: { Q4: 14.3, Q5: 16.8, Q8: 25.1, F16: 47.6 },
  },
  {
    id: "gemma-3-27b",
    name: "Gemma 3",
    params: 27,
    context: "27B · 128k 上下文",
    icon: <GemmaIcon className="size-4" />,
    sizes: { Q4: 17.2, Q5: 20.1, Q8: 28.9, F16: 54.0 },
  },
  {
    id: "deepseek-r1-32b",
    name: "DeepSeek R1",
    params: 32,
    context: "32B · 64k 上下文",
    icon: <DeepSeekIcon className="size-4" />,
    sizes: { Q4: 19.9, Q5: 23.2, Q8: 34.4, F16: 65.2 },
  },
  {
    id: "llama-3.3-70b",
    name: "Llama 3.3",
    params: 70,
    context: "70B · 128k 上下文",
    icon: <MetaIcon className="size-4" />,
    sizes: { Q4: 42.5, Q5: 49.8, Q8: 74.9, F16: 141.0 },
  },
];

export const FIT_DATA: ModelFitData = {
  machine: FIT_MACHINE,
  models: FIT_MODELS,
};

export interface ClusterNodePayload {
  node_name: string;
  gpu_spec: string;
  vram_total_gb: number;
  vram_available_gb: number;
  catalog: { key: string; display_name: string; params_b: number }[];
}

export const CLUSTER_NODE_PAYLOAD: ClusterNodePayload = {
  node_name: "RTX 4090 Node",
  gpu_spec: "24 GB GDDR6X",
  vram_total_gb: 24,
  vram_available_gb: 21,
  catalog: [
    { key: "qwen-7b", display_name: "Qwen 2.5 7B", params_b: 7 },
    { key: "gemma-12b", display_name: "Gemma 3 12B", params_b: 12 },
    { key: "mistral-24b", display_name: "Mistral Small 24B", params_b: 24 },
    { key: "deepseek-32b", display_name: "DeepSeek R1 32B", params_b: 32 },
  ],
};

export const toModelFitData = (payload: ClusterNodePayload): ModelFitData => ({
  machine: {
    name: payload.node_name,
    detail: payload.gpu_spec,
    total: payload.vram_total_gb,
    free: payload.vram_available_gb,
  },
  models: payload.catalog.map((item) => ({
    id: item.key,
    name: item.display_name,
    params: item.params_b,
  })),
});
