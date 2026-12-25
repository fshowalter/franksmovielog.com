import { getOpenGraphBackdrop } from "~/assets/backdrops";
import { componentToImageBytes, jpegResponse } from "~/utils/componentToImage";
import {
  openGraphCacheKey,
  withOpenGraphDiskCache,
} from "~/utils/openGraphCacheKey";

import { HomeOpenGraphImage } from "./HomeOpenGraphImage";

/** Cache key for the home page's Open Graph image. */
export function homeOpenGraphImageCacheKey(): string | undefined {
  return openGraphCacheKey({}, [
    "content/assets/backdrops/home.png",
    "src/assets/backdrops.ts",
    "src/features/home/HomeOpenGraphImage.tsx",
    "src/features/home/homeOpenGraphImageResponse.tsx",
  ]);
}

export async function homeOpenGraphImageResponse(): Promise<Response> {
  const image = await withOpenGraphDiskCache(
    homeOpenGraphImageCacheKey(),
    async () => {
      const backdrop = await getOpenGraphBackdrop("home");

      return componentToImageBytes(<HomeOpenGraphImage />, [
        {
          data: backdrop,
          src: "backdrop",
        },
      ]);
    },
  );

  return jpegResponse(image);
}
