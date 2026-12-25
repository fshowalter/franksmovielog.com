import type { APIRoute, InferGetStaticPropsType } from "astro";

import { getCollection } from "astro:content";

import {
  createOpenGraphImageResponse,
  openGraphImageCacheKey,
} from "~/utils/createOpenGraphImageResponse";

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export async function getStaticPaths() {
  const collections = await getCollection("collections");

  return collections.map(({ data: collection }) => {
    const image = {
      backdropSlug: collection.slug,
      title: collection.name,
    };

    return {
      cacheKey: openGraphImageCacheKey(image),
      params: {
        slug: collection.slug,
      },
      props: {
        image,
      },
    };
  });
}

/**
 * Generates the Open Graph image for a collection's page: its backdrop with
 * the collection name.
 */
export const GET: APIRoute = async function get({ props }) {
  const { image } = props as Props;

  return await createOpenGraphImageResponse(image);
};
