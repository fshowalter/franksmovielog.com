import type { APIRoute, InferGetStaticPropsType } from "astro";

import { getCollection } from "astro:content";

import {
  castAndCrewMemberOpenGraphImageCacheKey,
  createCastAndCrewMemberOpenGraphImageResponse,
} from "~/features/cast-and-crew-member/createCastAndCrewMemberOpenGraphImageResponse";

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export async function getStaticPaths() {
  const castAndCrew = await getCollection("castAndCrew");

  return castAndCrew.map(({ data: castAndCrewMember }) => {
    const image = {
      name: castAndCrewMember.name,
      portraitSlug: castAndCrewMember.slug,
    };

    return {
      cacheKey: castAndCrewMemberOpenGraphImageCacheKey(image),
      params: {
        slug: castAndCrewMember.slug,
      },
      props: {
        image,
      },
    };
  });
}

/**
 * Generates the Open Graph image for a cast and crew member's page: their
 * portrait beside their name.
 */
export const GET: APIRoute = async function get({ props }) {
  const { image } = props as Props;

  return await createCastAndCrewMemberOpenGraphImageResponse(image);
};
