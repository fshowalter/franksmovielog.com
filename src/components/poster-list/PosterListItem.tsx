import type { PosterImageProps } from "~/assets/posters";

import { PosterListItemPoster } from "./PosterListItemPoster";

const posterSizes =
  "(min-width: 1800px) 216px, (min-width: 1380px) calc(13.25vw - 20px), (min-width: 1280px) calc(20vw - 70px), (min-width: 1060px) calc(20vw - 57px), (min-width: 800px) calc(25vw - 60px), (min-width: 680px) calc(33vw - 61px), calc(23.06vw + 4px)";

export function PosterListItem({
  children,
  hasReview = true,
  posterImageProps,
  roundedBorder = false,
}: {
  children: React.ReactNode;
  hasReview?: boolean;
  posterImageProps: PosterImageProps;
  roundedBorder?: boolean;
}): React.JSX.Element {
  return (
    <li
      className={`
        group/list-item relative mb-1 flex w-full max-w-(--breakpoint-desktop)
        transform-gpu flex-row gap-x-[5%] px-container py-4 transition-transform
        duration-500
        tablet:w-(--poster-list-item-width) tablet:flex-col
        tablet:bg-transparent tablet:p-6
        desktop:p-7
        ${
          hasReview
            ? `
              bg-default
              tablet:rounded-lg
              tablet:has-[a:hover]:-translate-y-2
              tablet:has-[a:hover]:bg-default
              tablet:has-[a:hover]:drop-shadow-2xl
            `
            : `bg-transparent`
        }
      `}
    >
      <PosterListItemPoster
        imageProps={posterImageProps}
        roundedBorder={roundedBorder}
        sizes={posterSizes}
      />
      {children}
    </li>
  );
}
