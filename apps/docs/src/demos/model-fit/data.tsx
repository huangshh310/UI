import type { FitMachine, FitModel } from "@matt-ui/motion";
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
    sizes: { q4: 4.9, q5: 5.7, q8: 8.5, f16: 16.1 },
  },
  {
    id: "qwen-2.5-14b",
    name: "Qwen 2.5",
    params: 14,
    context: "14B · 128k 上下文",
    icon: <QwenIcon className="size-4" />,
    sizes: { q4: 9.0, q5: 10.5, q8: 15.7, f16: 29.4 },
  },
  {
    id: "mistral-small-24b",
    name: "Mistral Small 3",
    params: 24,
    context: "24B · 32k 上下文",
    icon: <MistralIcon className="size-4" />,
    sizes: { q4: 14.3, q5: 16.8, q8: 25.1, f16: 47.6 },
  },
  {
    id: "gemma-3-27b",
    name: "Gemma 3",
    params: 27,
    context: "27B · 128k 上下文",
    icon: <GemmaIcon className="size-4" />,
    sizes: { q4: 17.2, q5: 20.1, q8: 28.9, f16: 54.0 },
  },
  {
    id: "deepseek-r1-32b",
    name: "DeepSeek R1",
    params: 32,
    context: "32B · 64k 上下文",
    icon: <DeepSeekIcon className="size-4" />,
    sizes: { q4: 19.9, q5: 23.2, q8: 34.4, f16: 65.2 },
  },
  {
    id: "llama-3.3-70b",
    name: "Llama 3.3",
    params: 70,
    context: "70B · 128k 上下文",
    icon: <MetaIcon className="size-4" />,
    sizes: { q4: 42.5, q5: 49.8, q8: 74.9, f16: 141.0 },
  },
];
