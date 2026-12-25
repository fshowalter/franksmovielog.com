import type { ReactNode } from "react";

import { Renderer } from "@takumi-rs/core";
import { fromJsx } from "@takumi-rs/helpers/jsx";
import fs from "node:fs/promises";

/** Fonts read from disk for every Open Graph image. */
export const OPEN_GRAPH_FONT_PATHS = [
  "public/fonts/Frank-Ruhl-Libre/Frank-Ruhl-Libre-ExtraBold.ttf",
  "public/fonts/Frank-Ruhl-Libre/Frank-Ruhl-Libre-SemiBold.ttf",
  "public/fonts/Assistant/Assistant-Bold.ttf",
  "public/fonts/Assistant/Assistant-SemiBold.ttf",
] as const;

const fonts = [
  {
    data: await fs.readFile(`./${OPEN_GRAPH_FONT_PATHS[0]}`),
    name: "FrankRuhlLibre",
    weight: 800,
  },
  {
    data: await fs.readFile(`./${OPEN_GRAPH_FONT_PATHS[1]}`),
    name: "FrankRuhlLibre",
    weight: 600,
  },
  {
    data: await fs.readFile(`./${OPEN_GRAPH_FONT_PATHS[2]}`),
    name: "Assistant",
    weight: 700,
  },
  {
    data: await fs.readFile(`./${OPEN_GRAPH_FONT_PATHS[3]}`),
    name: "Assistant",
    weight: 600,
  },
];

const renderer = new Renderer();

export async function componentToImageBytes(
  component: ReactNode,
  images: { data: ArrayBuffer; src: string }[],
): Promise<Buffer> {
  const { css, node } = await fromJsx(component);

  return await renderer.render(node, {
    css,
    fonts,
    format: "jpeg",
    height: 630,
    images,
    width: 1200,
  });
}

export function jpegResponse(image: Buffer): Response {
  return new Response(image as ArrayBufferView<ArrayBuffer>, {
    headers: {
      "Content-Type": "image/jpeg",
    },
  });
}
