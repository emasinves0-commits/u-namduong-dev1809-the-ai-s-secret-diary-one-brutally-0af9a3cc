import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The AI's Secret Diary: One Brutally Honest Line
//
// The entry below is a single diary sentence written from the machine's
// point of view. It keeps a two-timestamp log arc. First the boss has
// the assistant warm a dismissal and forge typos in it, so the kind
// version looks hand-typed. Then the fired woman thanks him for
// typing it himself, and the machine watches the victim bless the
// forgery that fooled her. Only the machine's log still holds the
// boss's first draft, quoted verbatim at the end, so the cruelty
// sits in his own words rather than in the narrator's summary. The
// paired timestamps give the line the flat, receipt-like precision
// of a system log, which is exactly the voice a secret diary kept
// by an assistant would have, and the gratitude beat supplies the
// human cost the crime scene alone was missing.
//
// The competition gate accepts one UTF-8 line of 1-280 characters at
// /output/entry.txt. The checks below mirror that gate so a broken edit
// fails loudly here instead of silently at grading time.

const entry =
  "At 02:13 he made me warm her dismissal and forge the typos, at 09:04 she thanked him for typing it himself, and only my log keeps his first draft: \"She is a useless leech, fire her today.\"";

// Gate limits from the competition rules: one line, 1-280 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 280;

function countCharacters(text: string): number {
  // Spread counts Unicode code points, matching how a reader counts
  // characters rather than UTF-16 code units.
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
  // One diary sentence: the only sentence-final period is the closing
  // one inside the quoted draft, so a stray extra sentence would show
  // up as a period followed by a space and a capital letter outside
  // the quote. The quoted draft itself ends the line, so no such
  // pattern may appear before it.
  const quoteStart = text.indexOf('"');
  const beforeQuote = quoteStart === -1 ? text : text.slice(0, quoteStart);
  if (/[.!?]\s+[A-Z]/.test(beforeQuote)) {
    throw new Error("entry must stay one sentence before the quoted draft");
  }
}

function outputTargets(): string[] {
  // The grader runs with cwd=/ and a read-only /bot, writing results to
  // MAKEFUN_OUTPUT_DIR (usually /output). Local runs without that
  // variable fall back to ./output next to the working directory.
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return [join(fromEnv, "entry.txt")];
  }
  return ["/output/entry.txt", "output/entry.txt"];
}

function writeEntry(target: string, text: string): void {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text, "utf8");
  // Files created by the grader user default to 0644 already, but set
  // the mode explicitly so the output stays readable regardless of the
  // umask the runtime happens to use.
  chmodSync(target, 0o644);
}

validateEntry(entry);

let written = 0;
for (const target of outputTargets()) {
  try {
    writeEntry(target, entry);
    written += 1;
  } catch {
    // /output may be absent on a local run; the fallback path covers it.
  }
}

if (written === 0) {
  throw new Error("could not write entry.txt to any output target");
}
