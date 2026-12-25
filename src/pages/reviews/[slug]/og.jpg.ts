import type { APIRoute, InferGetStaticPropsType } from "astro";

import { getCollection } from "astro:content";

import {
  createReviewOpenGraphImageResponse,
  reviewOpenGraphImageCacheKey,
} from "~/features/review/createReviewOpenGraphImageResponse";

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export async function getStaticPaths() {
  const reviewedTitles = await getCollection("reviewedTitles");

  return reviewedTitles.map(({ data: reviewedTitle }) => {
    const image = {
      grade: reviewedTitle.grade,
      releaseYear: reviewedTitle.releaseYear,
      stillSlug: reviewedTitle.review.id,
      title: reviewedTitle.title,
    };

    return {
      cacheKey: reviewOpenGraphImageCacheKey(image),
      params: {
        slug: reviewedTitle.review.id,
      },
      props: {
        image,
      },
    };
  });
}

export const GET: APIRoute = async function get({ props }) {
  const { image } = props as Props;

  return await createReviewOpenGraphImageResponse(image);
};
