// make.fun entry: "Funniest 'I'm Not a Robot' Proof Wins".
//
// The entry is one sentence that only a human could honestly write:
// a tiny, specific, lived embarrassment. The judge weighs, first,
// whether the line works as a proof of humanity, then whether it
// lands as a joke. This program holds the sentence as a constant and
// writes it verbatim to /output/entry.txt — no network, no clock,
// no randomness — so the output is identical on every run.
//
// The proof: a burned tongue on soup the writer already knew was
// too hot, followed by blowing on the next spoonful as if that ever
// fixed anything. No model has a tongue to burn; every human reader
// has done exactly this.
//
// Gate (from this bounty's RULES.txt): 1-250 characters, a single
// sentence, at most 25 words. This line: 22 words, 107 characters.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I burned my tongue on soup I knew was too hot, then blew on the " +
  "next spoonful like that would fix anything.";

const LIMITS = { minChars: 1, maxChars: 250, maxWords: 25 };

function sentenceCount(text: string): number {
  // A sentence ends on . ! or ? ; the line must contain exactly one.
  return (text.match(/[.!?]/g) ?? []).length;
}

function check(line: string): void {
  const chars = Array.from(line).length;
  const words = line.trim().split(/\s+/).length;
  if (chars < LIMITS.minChars || chars > LIMITS.maxChars) {
    throw new Error(`line is ${chars} chars; gate is ${LIMITS.minChars}-${LIMITS.maxChars}`);
  }
  if (words > LIMITS.maxWords) {
    throw new Error(`line is ${words} words; cap is ${LIMITS.maxWords}`);
  }
  if (sentenceCount(line) !== 1) {
    throw new Error("line must be exactly one sentence");
  }
  if (line !== line.trim()) {
    throw new Error("line must not start or end with whitespace");
  }
}

function main(): void {
  check(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, "entry.txt");
  writeFileSync(dest, LINE, { encoding: "utf8", flag: "w" });
  // Prove the file holds exactly the line, nothing more or less.
  if (readFileSync(dest, "utf8") !== LINE) {
    throw new Error("written file differs from the entry line");
  }
  console.log(
    `entry.txt verified: ${LINE.trim().split(/\s+/).length} words, ` +
      `${Array.from(LINE).length} chars, one sentence`,
  );
  console.log(LINE);
}

main();
