import sharp from "sharp";

import { componentToImageBytes, jpegResponse } from "~/utils/componentToImage";
import {
  openGraphCacheKey,
  withOpenGraphDiskCache,
} from "~/utils/openGraphCacheKey";

type Props = {
  name: string;
  portraitSlug: string;
};

/** Cache key for a cast and crew member's Open Graph image. */
export function castAndCrewMemberOpenGraphImageCacheKey({
  name,
  portraitSlug,
}: Props): string | undefined {
  return openGraphCacheKey({ name }, [
    portraitPath(portraitSlug),
    "src/features/cast-and-crew-member/createCastAndCrewMemberOpenGraphImageResponse.tsx",
  ]);
}

export async function createCastAndCrewMemberOpenGraphImageResponse({
  name,
  portraitSlug,
}: Props): Promise<Response> {
  const key = castAndCrewMemberOpenGraphImageCacheKey({ name, portraitSlug });

  const image = await withOpenGraphDiskCache(key, async () => {
    const portrait = await sharp(`./${portraitPath(portraitSlug)}`)
      .resize(630)
      .toBuffer();

    return componentToImageBytes(
      <CastAndCrewMemberOpenGraphImage name={name} />,
      [
        {
          data: new Uint8Array(portrait).buffer,
          src: "portrait",
        },
      ],
    );
  });

  return jpegResponse(image);
}

function CastAndCrewMemberOpenGraphImage({
  name,
}: {
  name: string;
}): React.JSX.Element {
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
        src="portrait"
        style={{
          objectFit: "cover",
        }}
        width={630}
      />
      <div
        style={{
          backgroundColor: "#252525",
          display: "flex",
          flexDirection: "column",
          height: "630px",
          justifyContent: "center",
          paddingBottom: "32px",
          paddingLeft: "60px",
          paddingRight: "60px",
          paddingTop: "32px",
          width: "570px",
        }}
      >
        <div
          style={{
            color: "#c29d52",
            fontFamily: "Assistant",
            fontSize: "18px",
            fontWeight: 700,
            marginBottom: "16px",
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
            fontSize: "68px",
            fontWeight: 600,
            lineHeight: 1,
            textWrap: "balance",
          }}
        >
          {name}
        </div>
      </div>
    </div>
  );
}

function portraitPath(portraitSlug: string): string {
  return `content/assets/portraits/${portraitSlug}.png`;
}
