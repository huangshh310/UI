"use client";

import { AccountsDatabaseScreen } from "@matt-ui/screens";
import { ACCOUNTS_DATABASE_SAMPLE_DATA, ACCOUNTS_DATABASE_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function AccountsDatabaseScreenBasicDemo() {
  return (
    <AccountsDatabaseScreen
      shell="inset"
      shellData={ACCOUNTS_DATABASE_SHELL_DATA}
      data={ACCOUNTS_DATABASE_SAMPLE_DATA}
      defaultSelectedAccountId="acc-polaris"
      onSelectAccount={noop}
      onSaveAccount={noop}
      onFollowUpAccount={noop}
    />
  );
}
