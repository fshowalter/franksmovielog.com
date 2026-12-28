import type { AstroIntegration, AstroIntegrationLogger } from "astro";

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createIndex } from "pagefind";

type ViewingLogEntry = {
  date: string;
  medium: null | string;
  releaseYear: string;
  reviewSlug: null | string;
  sequence: string;
  sortTitle: string;
  title: string;
  venue: null | string;
};

const lastWatchedDateFormat = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
  weekday: "long",
  year: "numeric",
});

/**
 * Builds a second Pagefind index of the titles in the viewing log that have no
 * review, and so no page for the main index to find. The search box merges it.
 *
 * It's separate because frankshowalter.com loads the main index, and would show
 * these as links to pages that don't exist. It's written inside `/pagefind/` so
 * the main integration serves it under `astro dev`, and must run after that one.
 */
export function unreviewedSearchIndex({
  contentRoot,
}: {
  contentRoot: string;
}): AstroIntegration {
  return {
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        await buildIndex(
          await loadUnreviewedTitles(contentRoot),
          path.join(fileURLToPath(dir), "pagefind", "unreviewed"),
          logger,
        );
      },
    },
    name: "unreviewed-search-index",
  };
}

async function buildIndex(
  titles: ViewingLogEntry[],
  outputPath: string,
  logger: AstroIntegrationLogger,
): Promise<void> {
  const { errors: createErrors, index } = await createIndex();

  if (!index) {
    throw new Error(
      `Failed to create unreviewed index: ${createErrors.join(", ")}`,
    );
  }

  try {
    for (const title of titles) {
      const { errors } = await index.addHTMLFile({
        content: toHtml(title),
        // Pagefind needs a unique URL. Nothing links to it.
        url: `/unreviewed/${title.sortTitle}/`,
      });
      if (errors.length > 0) {
        throw new Error(`Failed to index ${title.title}: ${errors.join(", ")}`);
      }
    }

    const { errors } = await index.writeFiles({ outputPath });
    if (errors.length > 0) {
      throw new Error(`Failed to write unreviewed index: ${errors.join(", ")}`);
    }
    logger.info(`Indexed ${titles.length} unreviewed titles`);
  } finally {
    await index.deleteIndex();
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Words the medium and venue as the viewing history on review pages does.
function formatLastWatched({ date, medium, venue }: ViewingLogEntry): string {
  return [
    lastWatchedDateFormat.format(new Date(date)),
    medium && `via ${medium}`,
    venue && `at ${venue}`,
  ]
    .filter(Boolean)
    .join(" ");
}

async function loadUnreviewedTitles(
  contentRoot: string,
): Promise<ViewingLogEntry[]> {
  const directory = path.join(contentRoot, "data", "viewing-log");
  const files = await fs.readdir(directory);
  const titles = new Map<string, ViewingLogEntry>();

  for (const file of files.filter((name) => name.endsWith(".json"))) {
    const entries = JSON.parse(
      await fs.readFile(path.join(directory, file), "utf8"),
    ) as ViewingLogEntry[];

    for (const entry of entries) {
      // sortTitle includes the year, so remakes stay distinct.
      if (entry.reviewSlug) continue;

      const latest = titles.get(entry.sortTitle);
      if (!latest || entry.sequence > latest.sequence) {
        titles.set(entry.sortTitle, entry);
      }
    }
  }

  return [...titles.values()];
}

// The title's weight matches the one on review pages, so the two rank evenly.
// The last viewing is an attribute so it's shown in results but not searched.
function toHtml(entry: ViewingLogEntry): string {
  const { releaseYear, title } = entry;

  return `<html lang="en"><body data-pagefind-body data-pagefind-meta="unreviewed:true">
    <h1 data-pagefind-meta="title" data-pagefind-weight="10">${escapeHtml(title)}</h1>
    <p data-pagefind-meta="year">${escapeHtml(releaseYear)}</p>
    <div data-last-watched="${escapeHtml(formatLastWatched(entry))}" data-pagefind-meta="lastWatched[data-last-watched]"></div>
  </body></html>`;
}
