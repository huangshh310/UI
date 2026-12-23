"use client";

import { AnalyticsScreen } from "@matt-ui/screens";
import { ANALYTICS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AnalyticsScreenBasicDemo() {
  return (
    <AnalyticsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={ANALYTICS_SAMPLE_DATA}
      onPeriodChange={noop}
      onExportReport={noop}
      onSelectChannel={noop}
      onSelectProduct={noop}
    />
  );
}
