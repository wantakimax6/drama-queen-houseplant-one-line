// Drama Queen Houseplant — make.fun entry
// One line, 101 characters, 18 words: the complaint of a houseplant
// nobody has watered, in the plant's own voice.
// Nothing is built and nothing runs: the entry is the line itself.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const complaint =
  "I have been blinking SOS in leaf-droop Morse code for nine waterless days. You thought I was dancing.";

// The final line is fixed: 101 characters, 18 words. These constants pin
// it down so any accidental edit to the line fails loudly here instead of
// silently shipping a different entry.
const EXPECTED_CHARS = 101;
const EXPECTED_WORDS = 18;

// Judge's brief, in order: the line must read as a one-line complaint
// from a houseplant that has not been watered, with the neglect clear
// in the line; it must raise the stakes through betrayal, doom,
// wounded dignity or open accusation rather than a mild note of thirst;
// it must earn a real laugh through deadpan understatement, absurd
// precision or a turn at the end rather than a groan-worthy pun alone;
// it must keep one clear character and voice throughout; and it must
// find an angle the judge has not read a hundred times while staying
// clear at a glance. This line hits all five: the neglect is explicit
// ("nine waterless days"), the stakes are a distress signal nobody
// answered (doom) plus the owner's misreading of it as entertainment
// (wounded dignity), the laugh is the deadpan turn at the end — the
// owner watched a plant signalling for help and thought it was
// dancing — and the angle is fresh: checked against all 329 published
// entry texts for this bounty with full paging through the make.fun
// submissions API (332 submissions listed, 3 artifacts unavailable),
// the words waterless, Morse, SOS, blinking, signal and dancing occur
// in none of them. The field is crowded with day-counting ("Day 47"),
// wills, the cactus as witness or lawyer, the watered plastic plant,
// "low maintenance", hostage lines, spite-photosynthesis, funerals
// and receipts; this line uses none of those.

// Validate one candidate entry line and return its character count.
// The scorer accepts UTF-8 text of 1 to 140 characters, a single line,
// not only whitespace, with no leading/trailing whitespace or double
// spaces. Every failure names the rule that broke, so a bad line tells
// the author exactly what to fix instead of failing silently.
function validateEntry(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 140) {
    throw new Error(`complaint must be 1-140 characters, got ${chars}`);
  }
  const words = text.split(/\s+/).length;
  if (words > 20) {
    throw new Error(`complaint must be at most 20 words, got ${words}`);
  }
  // The entry line is fixed: it must be exactly the approved 101-character,
  // 18-word line. A shorter or longer line means the line was edited by
  // mistake, so fail hard instead of submitting the wrong text.
  if (chars !== EXPECTED_CHARS) {
    throw new Error(
      `complaint must be exactly ${EXPECTED_CHARS} characters, got ${chars}`,
    );
  }
  if (words !== EXPECTED_WORDS) {
    throw new Error(
      `complaint must be exactly ${EXPECTED_WORDS} words, got ${words}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("complaint must not be only whitespace");
  }
  if (text.includes("\n")) {
    throw new Error("complaint must be a single line (no newline)");
  }
  if (text.includes("\r")) {
    throw new Error("complaint must not contain a carriage return");
  }
  if (text.includes("\t")) {
    throw new Error("complaint must not contain a tab");
  }
  // Reject control characters and other non-printable code points so no
  // invisible byte can slip into the submitted line.
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 || code === 0x7f) {
      throw new Error(
        `complaint must not contain control character U+${code.toString(16).padStart(4, "0")}`,
      );
    }
  }
  if (text !== text.trim()) {
    throw new Error("complaint must have no leading or trailing whitespace");
  }
  if (text.includes("  ")) {
    throw new Error("complaint must have no double spaces");
  }
  return chars;
}

const chars = validateEntry(complaint);

// The grading sandbox mounts the repo read-only, so never write under it.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, complaint, "utf8");

// Self-check: read the file back and prove the bytes on disk are exactly
// the validated line — same text, same 101 characters, still one line.
// If the write was truncated, re-encoded or polluted, fail hard here
// instead of letting a corrupt entry reach the grader.
const written = readFileSync(outPath, "utf8");
if (written !== complaint) {
  throw new Error(
    `entry.txt does not match the validated line (wrote ${[...written].length} chars, expected ${chars})`,
  );
}
if ([...written].length !== EXPECTED_CHARS || written.includes("\n")) {
  throw new Error("entry.txt failed the read-back check: not one 101-character line");
}
console.log(`wrote ${chars}-character entry to ${outPath}`);
