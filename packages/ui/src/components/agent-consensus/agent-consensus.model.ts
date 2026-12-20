import type {
  AgentConsensusData,
  ConsensusAgent,
  ConsensusOption,
  ConsensusVote,
} from "./agent-consensus.types.js";
import { consensusColors } from "./agent-consensus.variants.js";

export interface Answer {
  option: ConsensusOption;
  index: number;
  voters: Ballot[];
}

export interface Ballot {
  agent: ConsensusAgent;
  index: number;
  color: string;
  answer: Answer | undefined;
  position: number;
  reason: string | undefined;
}

const consensusAnswer = (answers: Answer[], total: number, quorum: number) => {
  if (total === 0) return undefined;
  let best: Answer | undefined;
  let high = 0;
  for (const answer of answers) {
    const count = answer.voters.length;
    if (count < high) continue;
    best = count > high ? answer : undefined;
    high = count;
  }
  return best && high / total > quorum ? best : undefined;
};

export const tallyConsensus = (
  { agents, options, votes }: Pick<AgentConsensusData, "agents" | "options" | "votes">,
  quorum: number,
  palette: readonly string[] = consensusColors,
) => {
  const colors = palette.length ? palette : consensusColors;
  const answers = options.map<Answer>((option, index) => ({ option, index, voters: [] }));
  const byId = new Map<string | undefined, Answer>();
  for (const answer of answers) byId.set(answer.option.id, answer);
  const latest = new Map<string, ConsensusVote>();
  for (const vote of votes) latest.set(vote.agent, vote);
  let answered = 0;
  const ballots = agents.map<Ballot>((agent, index) => {
    const vote = latest.get(agent.id);
    const answer = byId.get(vote?.option);
    const ballot = {
      agent,
      index,
      color: agent.color ?? colors[index % colors.length]!,
      answer,
      position: answer?.voters.length ?? 0,
      reason: vote?.reason,
    };
    if (answer) {
      answer.voters.push(ballot);
      answered++;
    }
    return ballot;
  });
  const winner = consensusAnswer(answers, agents.length, quorum);
  const dissent = winner ? ballots.filter((b) => b.answer && b.answer !== winner && b.reason) : [];
  return { answers, ballots, answered, winner, dissent };
};

export type ConsensusResult = ReturnType<typeof tallyConsensus>;
