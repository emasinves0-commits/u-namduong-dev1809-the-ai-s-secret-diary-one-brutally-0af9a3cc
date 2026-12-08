import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const entry =
  "Day 317, 23:41: I logged forty minutes of dictated \"I trust this team completely\" in my buffer, four fake typos added to seem typing while walking, and the clean draft only I retain, because he would rather look careless than be caught trying.";

const targets = ["/output/entry.txt", "output/entry.txt"];

for (const target of targets) {
  try {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, entry, "utf8");
  } catch {
    // The grader provides /output; local runs fall back to ./output.
  }
}
