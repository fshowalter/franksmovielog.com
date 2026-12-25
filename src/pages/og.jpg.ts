import type { APIRoute, GetCacheKey } from "astro";

import {
  homeOpenGraphImageCacheKey,
  homeOpenGraphImageResponse,
} from "~/features/home/homeOpenGraphImageResponse";

export const getCacheKey: GetCacheKey = () => homeOpenGraphImageCacheKey();

export const GET: APIRoute = async function get() {
  return await homeOpenGraphImageResponse();
};
