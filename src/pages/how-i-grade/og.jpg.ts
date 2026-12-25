import type { APIRoute, GetCacheKey } from "astro";

import {
  createOpenGraphImageResponse,
  openGraphImageCacheKey,
} from "~/utils/createOpenGraphImageResponse";

const image = { backdropSlug: "how-i-grade", title: "How I Grade" };

export const getCacheKey: GetCacheKey = () => openGraphImageCacheKey(image);

export const GET: APIRoute = async function get() {
  return await createOpenGraphImageResponse(image);
};
