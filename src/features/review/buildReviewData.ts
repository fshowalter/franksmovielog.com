import type { CollectionEntry } from "astro:content";

import { getEntries, getEntry } from "astro:content";
import { createHash } from "node:crypto";

import type { MoreReviewsCardValue } from "~/components/more-reviews/toMoreReviewsCardValue";

import { toMoreReviewsCardValue } from "~/components/more-reviews/toMoreReviewsCardValue";
import { linkReviewedTitles } from "~/utils/linkReviewedTitles";

/**
 * Everything the review page renders, fully resolved: the reviewed title JSON,
 * the review and viewing markdown with links to other reviews applied, and the
 * values for every "more reviews" card.
 *
 * Components under features/review render only from this object and make no
 * content queries of their own, so a hash of it is a complete cache key for
 * the page. The one input it does not cover is image file contents: replacing
 * a poster or still under the same filename needs `astro build --force`.
 */
export type ReviewData = {
  moreCastAndCrew: (Omit<ReviewedTitle["moreCastAndCrew"][number], "titles"> & {
    titles: MoreReviewsCardValue[];
  })[];
  moreCollections: (Omit<ReviewedTitle["moreCollections"][number], "titles"> & {
    titles: MoreReviewsCardValue[];
  })[];
  moreReviews: MoreReviewsCardValue[];
  review: {
    date: Date;
    description: string;
    html: string | undefined;
    slug: string;
  };
  reviewedTitle: ReviewedTitle;
  viewings: ReviewViewing[];
};

export type ReviewViewing = {
  date: Date;
  medium: string | undefined;
  mediumNotesHtml: string | undefined;
  venue: string | undefined;
  venueNotesHtml: string | undefined;
  viewingNotesHtml: string | undefined;
};

type ReviewedTitle = CollectionEntry<"reviewedTitles">["data"];

export async function buildReviewData(
  reviewedTitle: ReviewedTitle,
): Promise<{ cacheKey: string; data: ReviewData }> {
  const { data: review } = await getEntry(reviewedTitle.review);

  const viewingEntries = await getEntries(reviewedTitle.viewings);
  viewingEntries.sort((a, b) => b.id.localeCompare(a.id));

  const data: ReviewData = {
    moreCastAndCrew: await Promise.all(
      reviewedTitle.moreCastAndCrew.map(async (member) => {
        return { ...member, titles: await toCardValues(member.titles) };
      }),
    ),
    moreCollections: await Promise.all(
      reviewedTitle.moreCollections.map(async (collection) => {
        return { ...collection, titles: await toCardValues(collection.titles) };
      }),
    ),
    moreReviews: await toCardValues(reviewedTitle.moreReviews),
    review: {
      date: review.date,
      description: review.description,
      html: await linkReviewedTitles(review.html),
      slug: review.slug,
    },
    reviewedTitle,
    viewings: await Promise.all(
      viewingEntries.map(async ({ data: viewing }) => {
        return {
          date: viewing.date,
          medium: viewing.medium,
          mediumNotesHtml: await linkReviewedTitles(viewing.mediumNotesHtml),
          venue: viewing.venue,
          venueNotesHtml: await linkReviewedTitles(viewing.venueNotesHtml),
          viewingNotesHtml: await linkReviewedTitles(viewing.viewingNotesHtml),
        };
      }),
    ),
  };

  return { cacheKey: hashReviewData(data), data };
}

function hashReviewData(data: ReviewData): string {
  return createHash("sha1").update(JSON.stringify(data)).digest("base64url");
}

async function toCardValues(
  references: ReviewedTitle["moreReviews"],
): Promise<MoreReviewsCardValue[]> {
  const entries = await getEntries(references);

  return Promise.all(entries.map(({ data }) => toMoreReviewsCardValue(data)));
}
