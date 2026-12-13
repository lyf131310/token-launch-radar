// Token Launch Radar: read the sealed snapshot, rank the pre-token protocols with
// the radar-2 model, and write the board, the dashboard's data, and the dossier.
//
// Run it from the repository root, for example:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json
// In the grader it runs with no arguments: the snapshot is /input/snapshot.json and
// the output directory is /output. Only the standard library is used.

import { cpSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { boardIssue, buildRadar, dataScript, parseSnapshot } from "./lib/model.ts";
import { buildDossier } from "./vendor/makefun-board.ts";

/** The directory this file lives in: the repository root, read-only in the grader. */
const repoRoot = dirname(fileURLToPath(import.meta.url));

/** The value after a `--name value` or `--name=value` argument, if one was given. */
function flagValue(argv: string[], name: string): string | undefined {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === name && i + 1 < argv.length) return argv[i + 1];
    if (arg.startsWith(`${name}=`)) return arg.slice(name.length + 1);
  }
  return undefined;
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const inputPath = flagValue(argv, "--input") ?? "/input/snapshot.json";
  const outputDir =
    flagValue(argv, "--output") ?? process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

  // 1. Read and parse the sealed snapshot.
  const snapshot = parseSnapshot(readFileSync(inputPath, "utf8"));

  // 2. Score it with the radar-2 model: the ranked board and the dashboard's data.
  const { board, radar } = buildRadar(snapshot);

  // 3. Refuse a board the gate would refuse, before writing anything.
  const issue = boardIssue(board, snapshot);
  if (issue !== null) throw new Error(`board refused: ${issue}`);

  // 4. Write the outputs. board.json is compact JSON with one trailing newline;
  // data.js is the dashboard's whole dataset as one script, no fetch, no network.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "board.json"), `${JSON.stringify({ rows: board })}\n`, "utf8");
  writeFileSync(join(outputDir, "data.js"), dataScript(radar), "utf8");

  // 5. Copy the dashboard and its screenshots beside the data, then build the
  // dossier from them. buildDossier returns the dossier's bytes; this file writes them.
  cpSync(join(repoRoot, "dashboard"), join(outputDir, "dashboard"), { recursive: true });
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
  const dossier = await buildDossier(outputDir, { text_max_bytes: 65536 });
  writeFileSync(join(outputDir, "dossier.json"), dossier);

  // 6. Say what was written, so a run's log shows the board it made. The dossier
  // is stat'ed back: a missing or empty file fails the run loudly instead of
  // passing silently with half an output directory.
  const dossierBytes = statSync(join(outputDir, "dossier.json")).size;
  if (dossierBytes === 0) throw new Error("dossier.json is empty");
  const top = board[0]!;
  console.log(
    `Token Launch Radar: ${snapshot.protocols.length} protocols, ` +
      `${board.length} board rows (${snapshot.watchlist.length} watchlist, ${radar.live.length} live), ` +
      `top ${top.slug} at $${top.implied_value_usd.toLocaleString("en-US")}, ` +
      `dossier ${dossierBytes.toLocaleString("en-US")} bytes -> ${outputDir}`,
  );
}

await main();
