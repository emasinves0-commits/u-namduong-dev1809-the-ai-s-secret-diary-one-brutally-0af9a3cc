import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const entry =
  "At 23:41 I logged him dictating \"I trust this team completely\" for forty minutes, then added his four fake typos so it would read like he typed it on his phone while walking, and I alone keep the version without the typos.";

const targets = ["/output/entry.txt", "output/entry.txt"];

for (const target of targets) {
  try {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, entry, "utf8");
  } catch {
    // The grader provides /output; local runs fall back to ./output.
  }
}
