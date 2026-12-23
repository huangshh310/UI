"use client";

import { BrandRegionsScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, BRAND_REGIONS_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function BrandRegionsScreenBasicDemo() {
  return (
    <BrandRegionsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={BRAND_REGIONS_SAMPLE_DATA}
      onMetricChange={noop}
      onRangeChange={noop}
      onSelectRegion={noop}
    />
  );
}
