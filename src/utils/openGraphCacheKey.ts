import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { OPEN_GRAPH_FONT_PATHS } from "./componentToImage";

/**
 * Directories holding the files that go into a key: source images, grade
 * SVGs and fonts, and the image generators' own source code.
 */
const TRACKED_DIRECTORIES = ["content/assets", "public", "src"];

/** Inputs shared by every Open Graph image. */
const SHARED_INPUTS = [
  ...OPEN_GRAPH_FONT_PATHS,
  "src/utils/componentToImage.ts",
  "src/utils/openGraphCacheKey.ts",
];

/**
 * Inside Astro's default cacheDir, so CI's cache of node_modules/.astro keeps
 * it. Not read from astro:config/server: importing that virtual module puts
 * every Open Graph route in a bundle chunk whose hash changes with content,
 * which invalidates all of them in the incremental build on any content edit.
 */
const diskCacheDir = pathToFileURL(
  path.join(process.cwd(), "node_modules/.astro/openGraphImageCache/"),
);

let fileHashes: Map<string, string> | undefined;

/**
 * A cache key for an Open Graph image, used twice: as the route's
 * incremental-build cacheKey, and to name its copy in a disk cache that
 * outlives Astro's (see withOpenGraphDiskCache).
 *
 * Astro hashes each route's module graph, but not the files the image
 * generators read with fs/sharp: source images under content/assets, grade
 * SVGs and fonts under public. Those are identified by git's content hash, so
 * no image bytes are read just to decide whether an image can be reused.
 *
 * `props` is everything else the image renders, such as its title text.
 * `files` are the repo-relative paths it depends on: the images it reads and
 * the generator's own source file. Fonts and the shared rendering code are
 * always included. A generator that starts importing other code affecting its
 * output must list that file too, or the disk cache won't notice the change.
 *
 * Returns undefined if a file's hash is unknown, for example when git is
 * unavailable, so the image is always rendered.
 */
export function openGraphCacheKey(
  props: Record<string, unknown>,
  files: string[],
): string | undefined {
  const hashes = getFileHashes();
  const inputs: [string, string][] = [];

  for (const file of [...files, ...SHARED_INPUTS]) {
    const hash = hashes.get(file);
    if (!hash) {
      return undefined;
    }
    inputs.push([file, hash]);
  }

  return createHash("sha1")
    .update(JSON.stringify({ inputs, props }))
    .digest("base64url");
}

/**
 * Render an Open Graph image, or reuse the copy saved under the same key.
 *
 * Astro discards its whole incremental cache when the lockfile or config
 * changes, which happens with most dependency updates. This disk cache is
 * keyed only on the image's own inputs, so those builds reuse the images
 * instead of rendering all of them again.
 */
export async function withOpenGraphDiskCache(
  key: string | undefined,
  render: () => Promise<Buffer>,
): Promise<Buffer> {
  if (!key) {
    return render();
  }

  const file = new URL(`${key}.jpg`, diskCacheDir);

  try {
    return await fs.readFile(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }

  const image = await render();
  await fs.mkdir(diskCacheDir, { recursive: true });
  await fs.writeFile(file, image);

  return image;
}

/**
 * Content hashes for the tracked files, read once per build.
 *
 * `git ls-files -s` gives the hashes of committed (or staged) contents. Files
 * that are modified or untracked in the working tree, such as a newly
 * exported still, are hashed directly with `git hash-object`.
 */
function getFileHashes(): Map<string, string> {
  if (fileHashes) {
    return fileHashes;
  }

  const hashes = new Map<string, string>();

  try {
    const staged = git(["ls-files", "-s", "--", ...TRACKED_DIRECTORIES]);
    for (const line of staged.split("\n")) {
      // <mode> <hash> <stage>\t<path>
      const match = /^\d+ ([\da-f]+) \d+\t(.+)$/.exec(line);
      if (match) {
        hashes.set(match[2], match[1]);
      }
    }

    const changed = git([
      "status",
      "--porcelain",
      "--untracked-files=all",
      "--no-renames",
      "--",
      ...TRACKED_DIRECTORIES,
    ])
      .split("\n")
      .filter((line) => line.length > 3)
      .map((line) => ({ file: line.slice(3), status: line.slice(0, 2) }));

    const present = changed
      .filter(({ status }) => !status.includes("D"))
      .map(({ file }) => file);

    for (const { file, status } of changed) {
      if (status.includes("D")) {
        hashes.delete(file);
      }
    }

    if (present.length > 0) {
      const objectHashes = git(["hash-object", "--", ...present])
        .trim()
        .split("\n");
      for (const [index, file] of present.entries()) {
        hashes.set(file, objectHashes[index]);
      }
    }
  } catch {
    hashes.clear();
  }

  fileHashes = hashes;

  return fileHashes;
}

function git(args: string[]): string {
  return execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}
