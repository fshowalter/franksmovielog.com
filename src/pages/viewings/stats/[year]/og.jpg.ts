import type { APIRoute, InferGetStaticPropsType } from "astro";

import { getCollection } from "astro:content";

import {
  createOpenGraphImageResponse,
  openGraphImageCacheKey,
} from "~/utils/createOpenGraphImageResponse";

/**
 * Props type inferred from getStaticPaths function, containing the image
 * for a year's viewing statistics page.
 */
type Props = InferGetStaticPropsType<typeof getStaticPaths>;

/**
 * Astro static path generation function that creates routes for yearly viewing statistics OG images.
 * Generates a static path for each year that has viewing statistics data, enabling pre-built
 * Open Graph images for individual yearly stats pages at build time.
 *
 * @returns Array of path objects with params (year), props (image) and a cache key for each year
 */
export async function getStaticPaths() {
  const yearStats = await getCollection("yearStats");

  return yearStats.map(({ data: stats }) => {
    const image = {
      backdropSlug: stats.year,
      title: `${stats.year} Stats`,
    };

    return {
      cacheKey: openGraphImageCacheKey(image),
      params: {
        year: stats.year,
      },
      props: {
        image,
      },
    };
  });
}

export const GET: APIRoute = async function get({ props }) {
  const { image } = props as Props;

  return await createOpenGraphImageResponse(image);
};
