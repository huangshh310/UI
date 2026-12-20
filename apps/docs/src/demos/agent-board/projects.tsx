import { AgentBoard } from "@matt-ui/ui";
import { PROJECT_BOARD_DATA } from "./data";

export default function ProjectBoardDemo() {
  return <AgentBoard className="max-w-[40rem]" title="研发项目概览" data={PROJECT_BOARD_DATA} />;
}
