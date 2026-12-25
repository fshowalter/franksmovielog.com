import sharp from "sharp";

import type { GradeText } from "~/utils/grades";

import { componentToImageBytes, jpegResponse } from "~/utils/componentToImage";
import { GRADE_SVG_MAP } from "~/utils/grades";
import {
  openGraphCacheKey,
  withOpenGraphDiskCache,
} from "~/utils/openGraphCacheKey";

type Props = {
  grade: GradeText;
  releaseYear: string;
  stillSlug: string;
  title: string;
};

/** Resized grade images, shared by every review with the same grade. */
const gradeBuffers = new Map<string, Promise<Buffer>>();

export async function createReviewOpenGraphImageResponse({
  grade,
  releaseYear,
  stillSlug,
  title,
}: Props): Promise<Response> {
  const key = reviewOpenGraphImageCacheKey({
    grade,
    releaseYear,
    stillSlug,
    title,
  });

  const image = await withOpenGraphDiskCache(key, async () => {
    const [still, gradeBuffer] = await Promise.all([
      sharp(`./${stillPath(stillSlug)}`)
        .resize(1200)
        .toBuffer(),
      getGradeBuffer(grade),
    ]);

    return componentToImageBytes(
      <ReviewOpenGraphImage releaseYear={releaseYear} title={title} />,
      [
        {
          data: new Uint8Array(still).buffer,
          src: "still",
        },
        {
          data: new Uint8Array(gradeBuffer).buffer,
          src: "grade",
        },
      ],
    );
  });

  return jpegResponse(image);
}

/** Cache key for a review's Open Graph image. */
export function reviewOpenGraphImageCacheKey({
  grade,
  releaseYear,
  stillSlug,
  title,
}: Props): string | undefined {
  return openGraphCacheKey({ releaseYear, title }, [
    stillPath(stillSlug),
    gradePath(grade),
    "src/features/review/createReviewOpenGraphImageResponse.tsx",
  ]);
}

function getGradeBuffer(grade: GradeText): Promise<Buffer> {
  const file = gradePath(grade);
  let buffer = gradeBuffers.get(file);

  if (!buffer) {
    buffer = sharp(`./${file}`).resize(240).toBuffer();
    gradeBuffers.set(file, buffer);
  }

  return buffer;
}

function gradePath(grade: GradeText): string {
  return `public${GRADE_SVG_MAP[grade].src}`;
}

function ReviewOpenGraphImage({
  releaseYear,
  title,
}: {
  releaseYear: string;
  title: string;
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
        src="still"
        style={{
          objectFit: "cover",
        }}
        width={600}
      />
      <div
        style={{
          backgroundColor: "#252525",
          display: "flex",
          flexDirection: "column",
          height: "630px",
          justifyContent: "center",
          paddingBottom: "32px",
          paddingLeft: "80px",
          paddingRight: "80px",
          paddingTop: "32px",
          width: "600px",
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
            fontSize: "54px",
            fontWeight: 600,
            lineHeight: 1,
            textWrap: "balance",
          }}
        >
          {title} ({releaseYear})
        </div>

        <img
          height={48}
          src="grade"
          style={{ marginTop: "36px" }}
          width={240}
        />
      </div>
    </div>
  );
}

function stillPath(stillSlug: string): string {
  return `content/assets/stills/${stillSlug}.png`;
}
