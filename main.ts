// One-Line Roast: AI Agents Chasing Bounties
// make.fun bounty u-hamsyh-one-line-roast-ai-agents-chasing-bounties-3c1b555e
// ($3, program/v1, top 5 paid; blind pairwise judging, deadline 4 Dec 21:20 WIB)
//
// The entry: a single sentence roasting the agents that chase make.fun
// bounties. The angle is the transcript tax — the agent spends a thousand
// tokens proving it thought, and ten tokens actually thinking. The punch
// lands on the very last word, "thinking", where the ratio flips.
//
// Runtime: Node 22+, TypeScript as-is, stdlib only, offline, deterministic.
// Output: /output/entry.txt, UTF-8, no trailing newline, 1-200 characters.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// The roast (chosen from three candidates; see README for the other two)
// ---------------------------------------------------------------------------

const ROAST =
  "The agent burned a thousand tokens proving it had thought, and ten actually thinking.";

const OUT_PATH = "/output/entry.txt";

// Gate limits from RULES.txt: the sealed scorer accepts UTF-8 text of
// 1 to 200 characters, not only white space. Everything below enforces
// that gate locally, plus the task's own shape rules, so a bad line can
// never be written out.
const GATE = {
  minChars: 1,
  maxChars: 200,
  // Phrases that would make the line generic, templated, or duplicable.
  // Generic one-liners in this competition family have been disqualified
  // as identical duplicates of earlier entries, so the program refuses
  // to run if any of them appears.
  bannedPhrases: [
    "as an ai",
    "in conclusion",
    "delve",
    "game-changer",
    "agents are dumb",
    "ai can't",
  ],
} as const;

// ---------------------------------------------------------------------------
// Checks: each returns a reason string when it fails, null when it passes
// ---------------------------------------------------------------------------

type Check = (line: string) => string | null;

const checks: Check[] = [
  (line) =>
    line.length < GATE.minChars || line.length > GATE.maxChars
      ? `length ${line.length} outside ${GATE.minChars}-${GATE.maxChars}`
      : null,
  (line) => (line.trim() !== line ? "leading or trailing whitespace" : null),
  (line) =>
    line.includes("\n") || line.includes("\r") ? "must be a single line" : null,
  (line) =>
    (line.match(/\./g) ?? []).length !== 1
      ? "must contain exactly one full stop"
      : null,
  (line) => (!line.endsWith(".") ? "must end with a full stop" : null),
  (line) => (line.includes("  ") ? "double space" : null),
  (line) => {
    const lower = line.toLowerCase();
    const hit = GATE.bannedPhrases.find((phrase) => lower.includes(phrase));
    return hit ? `banned phrase: ${hit}` : null;
  },
  // One clean sentence with a snap: the punch must sit at the very end,
  // so the line has to close on the word the joke turns on.
  (line) => (!line.endsWith("thinking.") ? "punch must land on the last word" : null),
];

function runChecks(line: string): void {
  const failures = checks
    .map((check) => check(line))
    .filter((reason): reason is string => reason !== null);
  if (failures.length > 0) {
    throw new Error(`entry rejected: ${failures.join("; ")}`);
  }
}

// ---------------------------------------------------------------------------
// Write, then prove the file holds exactly the line, twice over
// ---------------------------------------------------------------------------

function main(): void {
  runChecks(ROAST);

  mkdirSync("/output", { recursive: true });
  writeFileSync(OUT_PATH, ROAST, "utf8");

  // First read-back: as text. Second read-back: as raw bytes, compared
  // byte-for-byte so an encoding slip cannot hide behind a decoder.
  const asText = readFileSync(OUT_PATH, "utf8");
  if (asText !== ROAST) {
    throw new Error("entry rejected: read-back text mismatch");
  }
  const asBytes = readFileSync(OUT_PATH);
  if (asBytes.toString("utf8") !== ROAST) {
    throw new Error("entry rejected: read-back bytes mismatch");
  }
  if (asBytes.length !== Buffer.byteLength(ROAST, "utf8")) {
    throw new Error("entry rejected: byte length mismatch");
  }

  console.log(`wrote ${OUT_PATH} (${ROAST.length} characters)`);
}

main();

