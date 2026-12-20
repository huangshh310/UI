import type { AgentMetroMapData } from "@matt-ui/motion";

/** 模拟业务后端返回的原始流水线结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface PipelineApiResponse {
  stages: {
    stage_id: string;
    stage_name: string;
    grid: [number, number];
    needs_review?: boolean;
  }[];
  workers: {
    worker_id: string;
    display_name: string;
    model: string;
    route: string[];
    cursor: string;
    done: boolean;
  }[];
}

export const PIPELINE_API_RESPONSE: PipelineApiResponse = {
  stages: [
    { stage_id: "intake", stage_name: "Intake", grid: [0, 1] },
    { stage_id: "triage", stage_name: "Triage", grid: [1, 1] },
    { stage_id: "patch", stage_name: "Patch", grid: [2, 0] },
    { stage_id: "docs", stage_name: "Docs", grid: [2, 2] },
    { stage_id: "verify", stage_name: "Verify", grid: [3, 1] },
    { stage_id: "ship", stage_name: "Ship", grid: [4, 1], needs_review: true },
  ],
  workers: [
    {
      worker_id: "lead",
      display_name: "Lead",
      model: "Claude Opus 5.5",
      route: ["intake", "triage", "verify", "ship"],
      cursor: "verify",
      done: false,
    },
    {
      worker_id: "dev",
      display_name: "Dev",
      model: "GPT-5.5 Codex",
      route: ["triage", "patch", "verify"],
      cursor: "verify",
      done: true,
    },
    {
      worker_id: "doc",
      display_name: "Docs",
      model: "Gemini 3 Pro",
      route: ["triage", "docs", "verify"],
      cursor: "docs",
      done: false,
    },
  ],
};

export const toMetroMap = (response: PipelineApiResponse): AgentMetroMapData => ({
  stations: response.stages.map((stage) => ({
    id: stage.stage_id,
    label: stage.stage_name,
    col: stage.grid[0],
    row: stage.grid[1],
    status: stage.needs_review ? "waiting" : undefined,
  })),
  lines: response.workers.map((worker) => ({
    id: worker.worker_id,
    name: worker.display_name,
    model: worker.model,
    stations: worker.route,
    at: worker.cursor,
    status: worker.done ? "done" : "running",
  })),
});
