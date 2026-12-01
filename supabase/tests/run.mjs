// Runs the pgTAP database tests with psql against TEST_DATABASE_URL.
//
// Each test file runs with _setup.sql in one transaction that rolls back, so
// the database is left unchanged. The file is sent as a single request, which
// keeps runs fast against a distant database.

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const url = process.env.TEST_DATABASE_URL;
if (!url) {
  console.error("TEST_DATABASE_URL is not set.");
  process.exit(1);
}

const dir = join(import.meta.dirname, "database");
const setup = readFileSync(join(dir, "_setup.sql"), "utf8");
const files = readdirSync(dir)
  .filter((file) => file.endsWith(".test.sql"))
  .sort();

let failed = false;

for (const file of files) {
  const test = readFileSync(join(dir, file), "utf8");
  const sql = [
    "begin;",
    setup,
    test,
    "select * from finish();",
    "rollback;",
  ].join("\n");

  const started = Date.now();
  const result = spawnSync(
    "psql",
    [url, "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c", sql],
    { encoding: "utf8" },
  );
  const seconds = ((Date.now() - started) / 1000).toFixed(1);

  if (result.error) {
    console.error(`Could not run psql: ${result.error.message}`);
    process.exit(1);
  }

  const output = `${result.stdout}${result.stderr}`;
  const passed =
    result.status === 0 &&
    !/^not ok/m.test(output) &&
    !/^# Looks like you/m.test(output);

  console.log(`${passed ? "PASS" : "FAIL"} ${file} (${seconds}s)`);
  if (!passed) {
    failed = true;
    console.log(output);
  }
}

process.exit(failed ? 1 : 0);
