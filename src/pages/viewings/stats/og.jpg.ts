import type { APIRoute, GetCacheKey } from "astro";

import {
  createOpenGraphImageResponse,
  openGraphImageCacheKey,
} from "~/utils/createOpenGraphImageResponse";

const image = { backdropSlug: "stats", title: "All-Time Stats" };

export const getCacheKey: GetCacheKey = () => openGraphImageCacheKey(image);

export const GET: APIRoute = async function get() {
  return await createOpenGraphImageResponse(image);
};
