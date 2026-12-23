"use client";

import { EvalsScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, EVALS_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function EvalsScreenBasicDemo() {
  return (
    <EvalsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={EVALS_SAMPLE_DATA}
      onSelectVersion={noop}
      onRerunAll={noop}
      onReviewChange={noop}
      onRerunCase={noop}
    />
  );
}
