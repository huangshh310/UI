"use client";

import { FoldersOverviewScreen } from "@matt-ui/screens";
import { FOLDERS_OVERVIEW_SAMPLE_DATA, FOLDERS_OVERVIEW_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function FoldersOverviewScreenBasicDemo() {
  return (
    <FoldersOverviewScreen
      shell="inset"
      shellData={FOLDERS_OVERVIEW_SHELL_DATA}
      data={FOLDERS_OVERVIEW_SAMPLE_DATA}
      onCreateFolder={noop}
      onSelectFolder={noop}
      onUseTemplate={noop}
      onTabChange={noop}
      onSortByChange={noop}
      onViewModeChange={noop}
    />
  );
}
