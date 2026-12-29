import type { PosterImageProps } from "~/assets/posters";

export function PosterListItemPoster({
  imageProps,
  roundedBorder = false,
  sizes,
}: {
  imageProps: PosterImageProps;
  roundedBorder?: boolean;
  sizes: string;
}): React.JSX.Element {
  return (
    <div
      className={`
        relative w-1/4 max-w-[250px] shrink-0 self-start overflow-hidden
        ${
          roundedBorder
            ? `
              rounded-md ring ring-subtle/25
              after:rounded-md
            `
            : ""
        }
        after:absolute after:top-0 after:left-0 after:z-above after:size-full
        after:overflow-hidden after:bg-default after:opacity-15
        after:transition-all after:duration-500
        group-has-[a:hover]/list-item:after:opacity-0
        tablet:w-full
      `}
    >
      <img
        {...imageProps}
        alt=""
        className={`
          aspect-poster w-full transform-gpu object-cover transition-transform
          duration-500
          group-has-[a:hover]/list-item:scale-110
        `}
        decoding="async"
        loading="lazy"
        sizes={sizes}
      />
    </div>
  );
}
