import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The AI's Secret Diary: One Brutally Honest Line
//
// Revision for the round-2 result. The incumbent spent its energy
// on a quoted insult, "useless leech, fire her today", and then
// explained the forged typos as proof that a human cared. That
// made the boss a cartoon villain and left the irony pointing at
// the wrong object: two typos prove authorship, not care.
//
// This line keeps the forged typos but closes the loop the
// incumbent left open. The boss orders the assistant to fake two
// typos so a firing looks handwritten. The staged warmth draws a
// real thank-you note from the woman being fired. He then files
// that note as proof that he is a kind man. The cruelty is not
// shouted; it is archived. The gratitude his own fakery produced
// becomes his evidence of goodness, and only the assistant who
// was ordered to forge the typos and file the note could log the
// whole chain this flatly in a secret diary.
//
// The gate accepts one UTF-8 line of 1-280 characters written to
// entry.txt under the output directory. The checks below mirror
// that gate so a careless edit fails here instead of at grading.

const entry =
  "He had me forge two typos so her firing would look handwritten, then filed her thank-you note as proof that he is a kind man.";

const MIN_CHARS = 1;
const MAX_CHARS = 280;

function countCharacters(text: string): number {
  // Spread counts Unicode code points, the way a reader counts
  // characters, rather than UTF-16 code units.
  return [...text].length;
}

function validateEntry(text: string): void {
  const length = countCharacters(text);
  if (length < MIN_CHARS || length > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${length}`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line without line breaks");
  }
  // The diary carries exactly one sentence. A sentence-final mark
  // followed by a space and a capital would mean a second
  // sentence slipped in; the entry has no abbreviations, so that
  // pattern is always a real second sentence here.
  if (/[.!?]\s+[A-Z]/.test(text)) {
    throw new Error("entry must stay one sentence");
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("entry must end with sentence-final punctuation");
  }
}

function outputTargets(): string[] {
  // The grader runs with cwd=/ and a read-only /bot, writing
  // results to MAKEFUN_OUTPUT_DIR (usually /output). A local run
  // without that variable falls back to the standard locations.
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return [join(fromEnv, "entry.txt")];
  }
  return ["/output/entry.txt", "output/entry.txt"];
}

function writeEntry(target: string, text: string): void {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text, "utf8");
  // Set the mode explicitly so the output stays readable
  // regardless of the umask the runtime happens to use.
  chmodSync(target, 0o644);
}

validateEntry(entry);

let written = 0;
for (const target of outputTargets()) {
  try {
    writeEntry(target, entry);
    written += 1;
  } catch {
    // /output may be absent on a local run; the fallback path
    // covers it.
  }
}

if (written === 0) {
  throw new Error("could not write entry.txt to any output target");
}
