import sharp from "sharp";

import { componentToImageBytes, jpegResponse } from "~/utils/componentToImage";
import {
  openGraphCacheKey,
  withOpenGraphDiskCache,
} from "~/utils/openGraphCacheKey";

type Props = {
  backdropSlug: string;
  title: string;
};

export async function createOpenGraphImageResponse({
  backdropSlug,
  title,
}: Props): Promise<Response> {
  const key = openGraphImageCacheKey({ backdropSlug, title });

  const image = await withOpenGraphDiskCache(key, async () => {
    const backdrop = await sharp(`./${backdropPath(backdropSlug)}`)
      .resize(1200)
      .toBuffer();

    return componentToImageBytes(<OpenGraphImage title={title} />, [
      {
        data: new Uint8Array(backdrop).buffer,
        src: "backdrop",
      },
    ]);
  });

  return jpegResponse(image);
}

/** Cache key for an image made by createOpenGraphImageResponse. */
export function openGraphImageCacheKey({
  backdropSlug,
  title,
}: Props): string | undefined {
  return openGraphCacheKey({ title }, [
    backdropPath(backdropSlug),
    "src/utils/createOpenGraphImageResponse.tsx",
  ]);
}

function backdropPath(backdropSlug: string): string {
  return `content/assets/backdrops/${backdropSlug}.png`;
}

function OpenGraphImage({ title }: { title: string }): React.JSX.Element {
  "use no memo";

  return (
    <div
      style={{
        display: "flex",
        height: "630px",
        position: "relative",
        width: "1200px",
      }}
    >
      <img
        height={630}
        src="backdrop"
        style={{
          objectFit: "cover",
        }}
        width={1200}
      />
      <div
        style={{
          backgroundImage:
            "radial-gradient(ellipse at left bottom, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0.75) 11%, rgba(0, 0, 0, 0) 70%)",
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          paddingBottom: "64px",
          paddingLeft: "80px",
          paddingRight: "80px",
          paddingTop: "332px",
          position: "absolute",
          width: "1200px",
        }}
      >
        <div
          style={{
            color: "#c29d52",
            fontFamily: "Assistant",
            fontSize: "18px",
            fontWeight: 700,
            marginBottom: "8px",
            textTransform: "uppercase",
          }}
        >
          Frank&apos;s Movie Log
        </div>
        <div
          style={{
            color: "#fff",
            display: "flex",
            flexWrap: "wrap",
            fontFamily: "FrankRuhlLibre",
            fontSize: "88px",
            fontWeight: 800,
            lineHeight: 1,
            textShadow: "1px 1px 2px black",
            textWrap: "balance",
          }}
        >
          {title}
        </div>
      </div>
    </div>
  );
}
