import type { CollectionEntry } from "astro:content";

import { getEntry } from "astro:content";

/**
 * Everything a MoreReviewsCard renders. Resolved up front so the card needs
 * no content queries and the value can be hashed into a page's cache key.
 */
export type MoreReviewsCardValue = {
  excerptHtml: string;
  genres: string[];
  grade: CollectionEntry<"reviewedTitles">["data"]["grade"];
  releaseYear: string;
  slug: string;
  title: string;
};

export async function toMoreReviewsCardValue(
  reviewedTitle: CollectionEntry<"reviewedTitles">["data"],
): Promise<MoreReviewsCardValue> {
  const { data: review } = await getEntry(reviewedTitle.review);

  return {
    excerptHtml: review.excerptHtml,
    genres: reviewedTitle.genres,
    grade: reviewedTitle.grade,
    releaseYear: reviewedTitle.releaseYear,
    slug: review.slug,
    title: reviewedTitle.title,
  };
}
