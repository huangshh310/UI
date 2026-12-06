#!/usr/bin/env node
/** matt-ui Registry CLI 入口。 */
import { parseCliArgs } from "./cli.js";
import { installComponents } from "./install.js";

try {
  await installComponents(parseCliArgs(process.argv.slice(2)));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
