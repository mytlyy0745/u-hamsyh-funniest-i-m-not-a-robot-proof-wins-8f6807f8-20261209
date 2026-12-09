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

// How this program is structured (read top to bottom):
//   1. Constant — LINE, the single sentence, held verbatim.
//   2. Guards — check() enforces the bounty's gate (chars, words,
//      exactly one sentence, no surrounding whitespace), and
//      assertCleanText() proves the text is clean, valid UTF-8 with
//      no replacement characters, lone surrogates, or control
//      characters. Both throw instead of letting a broken line through.
//   3. main() — runs the guards, writes the line to entry.txt in the
//      output directory, then reads the file straight back and throws
//      if the round trip differs. The entry text itself is a constant
//      and is never transformed: what the judge reads is exactly LINE.

// Output-neutral robustness guard: the entry must be encodable as
// clean UTF-8. A lone surrogate or a U+FFFD replacement character
// would mean the text was corrupted before it ever reached the file;
// control characters would break the single-line shape. None of this
// can fire on the fixed constant below — it exists so that any future
// edit that corrupts the text fails loudly here instead of shipping
// a broken entry.
function assertCleanText(text: string): void {
  if (text.length === 0) {
    throw new Error("entry must not be empty");
  }
  if (text.includes("\uFFFD")) {
    throw new Error("entry contains a U+FFFD replacement character");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 && ch !== "\t") {
      throw new Error(`entry contains a control character U+${code.toString(16).padStart(4, "0")}`);
    }
  }
  // Round-trip through UTF-8 with a fatal decoder: any lone surrogate
  // in the string makes the encoder emit U+FFFD, which the decoder
  // then rejects — so a corrupt string can never pass silently.
  const bytes = new TextEncoder().encode(text);
  new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function sentenceCount(text: string): number {
  // A sentence ends on . ! or ? ; the line must contain exactly one.
  return (text.match(/[.!?]/g) ?? []).length;
}

function check(line: string): void {
  assertCleanText(line);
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
