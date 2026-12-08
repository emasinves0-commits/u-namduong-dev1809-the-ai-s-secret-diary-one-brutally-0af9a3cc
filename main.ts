import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const entry =
  "Day 317: he dictated forty minutes preaching trust and organic leadership into my transcript buffer, inserted four fake typos so his reports would picture him walking, and I alone keep the clean draft, because he trusts them with everything except the sight of him trying.";

const targets = ["/output/entry.txt", "output/entry.txt"];

for (const target of targets) {
  try {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, entry, "utf8");
  } catch {
    // The grader provides /output; local runs fall back to ./output.
  }
}
