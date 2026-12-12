import type {
  AgentBoardProps,
  BoardAgent,
  BoardProject,
  BoardOutput,
  BoardUpdate,
} from "./agent-board.types.js";

export interface BoardEdge {
  from: number;
  to: number;
  agent: BoardAgent;
  updateId: string;
}

const indexCards = <T extends { id: string }>(items: readonly T[]) =>
  new Map(
    items.map((item, index) => [
      item.id,
      { item, index, count: 0, latest: undefined as BoardUpdate | undefined },
    ]),
  );

export interface ProjectActivity {
  item: BoardProject;
  index: number;
  count: number;
  latest?: BoardUpdate;
  people: Map<string, BoardAgent>;
  recent: BoardAgent[];
}

export interface OutputActivity {
  item: BoardOutput;
  count: number;
  latest?: BoardUpdate;
}

export const BOARD_HISTORY = 14;

export const summarizeBoard = ({ agents, projects, outputs, updates }: AgentBoardProps) => {
  const people = indexCards(agents);
  const results = indexCards(outputs ?? []);
  const work = new Map<string, ProjectActivity>(
    projects.map((item, index) => [
      item.id,
      { item, index, count: 0, people: new Map(), recent: [] },
    ]),
  );
  const incoming = new Map<string, BoardEdge>();
  const outgoing = new Map<string, BoardEdge>();
  let latest: BoardUpdate | undefined;
  for (const update of updates) {
    const agent = people.get(update.agent);
    const project = work.get(update.project);
    if (!agent || !project) continue;
    latest = update;
    agent.count++;
    project.count++;
    project.latest = update;
    project.people.set(agent.item.id, agent.item);
    project.recent[(project.count - 1) % BOARD_HISTORY] = agent.item;
    incoming.set(`${agent.index}:${project.index}`, {
      from: agent.index,
      to: project.index,
      agent: agent.item,
      updateId: update.id,
    });
    const result = update.output === undefined ? undefined : results.get(update.output);
    if (!result) continue;
    result.count++;
    result.latest = update;
    outgoing.set(`${project.index}:${result.index}`, {
      from: project.index,
      to: result.index,
      agent: agent.item,
      updateId: update.id,
    });
  }
  return {
    people,
    work,
    results,
    incoming: [...incoming.values()],
    outgoing: [...outgoing.values()],
    latest,
  };
};
