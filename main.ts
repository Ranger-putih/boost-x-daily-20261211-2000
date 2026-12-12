// Entry program for the boost-x-daily-20261211-2000 bounty.
// The house reads POSTS.json from this repository and scores the four
// quote posts it names. This program validates that list, then copies
// it byte for byte into the output directory and exits cleanly.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const parsed = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8"));
const posts: unknown = parsed.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}
const seen = new Set<string>();
const handles = new Set<string>();
for (const post of posts) {
  const match = typeof post === "string" ? post.match(/^https:\/\/x\.com\/([^/]+)\/status\/\d+$/) : null;
  if (!match) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  handles.add(match[1].toLowerCase());
  if (seen.has(post)) {
    throw new Error(`duplicate post address: ${post}`);
  }
  seen.add(post);
}
if (handles.size !== 1) {
  throw new Error("all posts must come from one X account");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, "POSTS.json"), join(outputDir, "POSTS.json"));
console.log(`wrote ${posts.length} post addresses to ${join(outputDir, "POSTS.json")}`);
