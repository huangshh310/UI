"use client";

import { IntegrationSettings } from "@matt-ui/motion";
import { BASIC_DEFAULT_VALUES, STORE_INTEGRATION_META } from "./data";

function StoreBagLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 8V6.8a3.5 3.5 0 0 1 7 0V8"
        stroke="#106837"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M5.2 8.2h13.6l1.1 11.1a2 2 0 0 1-2 2.2H6.1a2 2 0 0 1-2-2.2l1.1-11.1Z"
        fill="#5fc88a"
        fillOpacity="0.24"
        stroke="#106837"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 13.8 11.2 15.6 14.8 11.8"
        stroke="#106837"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function IntegrationSettingsBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <IntegrationSettings
        name={STORE_INTEGRATION_META.name}
        logo={<StoreBagLogo />}
        count={STORE_INTEGRATION_META.count}
        meta={STORE_INTEGRATION_META.meta}
        defaultValues={BASIC_DEFAULT_VALUES}
        siteHint={STORE_INTEGRATION_META.siteHint}
        surface="clean"
      />
    </div>
  );
}
