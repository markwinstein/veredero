import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { RIDING_STYLES } from "@/lib/types";
import { OG_IMAGE_ALT } from "@/lib/seo";

export const alt = OG_IMAGE_ALT;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const PAPER = "#f7f4ee";
const INK = "#1c1b18";
const MUTED = "#5f5b52";
const SECONDARY = "#b8532a";
const ACCENT = "#2d5a3d";
const HAIRLINE = "#d8d3c8";
const DOT = "#d6d4ce";

const FONT_FETCH_URLS = {
  "IBMPlexMono-Regular.ttf":
    "https://github.com/google/fonts/raw/main/ofl/ibmplexmono/IBMPlexMono-Regular.ttf",
  "IBMPlexMono-Medium.ttf":
    "https://github.com/google/fonts/raw/main/ofl/ibmplexmono/IBMPlexMono-Medium.ttf",
  "IBMPlexMono-SemiBold.ttf":
    "https://github.com/google/fonts/raw/main/ofl/ibmplexmono/IBMPlexMono-SemiBold.ttf",
};

function toArrayBuffer(data: Buffer): ArrayBuffer {
  return data.buffer.slice(
    data.byteOffset,
    data.byteOffset + data.byteLength,
  ) as ArrayBuffer;
}

async function readLocalFont(path: string): Promise<ArrayBuffer | null> {
  try {
    return toArrayBuffer(await readFile(path));
  } catch {
    return null;
  }
}

async function fetchFont(
  filename: keyof typeof FONT_FETCH_URLS,
): Promise<ArrayBuffer> {
  const url = FONT_FETCH_URLS[filename];

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${filename}: ${response.status}`);
  }
  return await response.arrayBuffer();
}

async function loadFontFile(
  filename: keyof typeof FONT_FETCH_URLS,
  localPath: string,
): Promise<ArrayBuffer> {
  const local = await readLocalFont(localPath);
  if (local) return local;
  return fetchFont(filename);
}

const fontsPromise = Promise.all([
  loadFontFile(
    "IBMPlexMono-Regular.ttf",
    join(process.cwd(), "src/fonts/IBMPlexMono-Regular.ttf"),
  ),
  loadFontFile(
    "IBMPlexMono-Medium.ttf",
    join(process.cwd(), "src/fonts/IBMPlexMono-Medium.ttf"),
  ),
  loadFontFile(
    "IBMPlexMono-SemiBold.ttf",
    join(process.cwd(), "src/fonts/IBMPlexMono-SemiBold.ttf"),
  ),
]);

function shareBackgroundDataUri(): string {
  const dots: string[] = [];
  for (let y = 9; y < size.height; y += 18) {
    for (let x = 9; x < size.width; x += 18) {
      dots.push(`<circle cx="${x}" cy="${y}" r="1.25" fill="${DOT}"/>`);
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${size.height}" viewBox="0 0 ${size.width} ${size.height}">
  <rect width="${size.width}" height="${size.height}" fill="${PAPER}"/>
  ${dots.join("")}
  <rect x="28.5" y="28.5" width="1143" height="573" fill="none" stroke="${HAIRLINE}" stroke-width="1"/>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export function ridingStylesShareLine(): string {
  return RIDING_STYLES.map((style) => style.toUpperCase()).join(" · ");
}

function TrackedText({
  text,
  gap,
  color,
  fontSize,
  fontWeight,
}: {
  text: string;
  gap: number;
  color: string;
  fontSize: number;
  fontWeight: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        color,
        fontSize,
        fontWeight,
        lineHeight: 1,
        gap,
      }}
    >
      {text.split("").map((character, index) => (
        <div key={`${character}-${index}`} style={{ display: "flex" }}>
          {character === " " ? "\u00A0" : character}
        </div>
      ))}
    </div>
  );
}

export async function createShareImageResponse(): Promise<ImageResponse> {
  const [regular, medium, semibold] = await fontsPromise;
  const ridingStylesLine = ridingStylesShareLine();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: PAPER,
          backgroundImage: `url(${shareBackgroundDataUri()})`,
          backgroundSize: "1200px 630px",
          backgroundRepeat: "no-repeat",
          fontFamily: "IBM Plex Mono",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "100%",
            padding: "28px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flex: 1,
              paddingTop: 83,
            }}
          >
            <TrackedText
              text="VEREDERO"
              gap={22.4}
              color={INK}
              fontSize={104}
              fontWeight={500}
            />
            <div
              style={{
                display: "flex",
                width: 18,
                height: 18,
                marginTop: 31,
                backgroundColor: SECONDARY,
              }}
            />
            <div style={{ display: "flex", marginTop: 33 }}>
              <TrackedText
                text="INDEPENDENT BIKE & GEAR DIRECTORY"
                gap={5.05}
                color={MUTED}
                fontSize={21}
                fontWeight={400}
              />
            </div>
            <div
              style={{
                display: "flex",
                width: 120,
                height: 1,
                marginTop: 48,
                backgroundColor: HAIRLINE,
              }}
            />
            <div
              style={{
                display: "flex",
                marginTop: 46,
                color: SECONDARY,
                fontSize: 39,
                fontWeight: 500,
                letterSpacing: 0,
                lineHeight: 1,
              }}
            >
              Independent Bike & Gear Makers
            </div>
          </div>
          <div
            style={{
              display: "flex",
              width: "100%",
              height: 1,
              backgroundColor: HAIRLINE,
            }}
          />
          <div
            style={{
              display: "flex",
              width: "100%",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "28px 40px 32px",
            }}
          >
            <div
              style={{
                display: "flex",
                color: ACCENT,
                fontSize: 20,
                fontWeight: 500,
                letterSpacing: 2.2,
                lineHeight: 1,
              }}
            >
              {ridingStylesLine}
            </div>
            <div
              style={{
                display: "flex",
                color: INK,
                fontSize: 20,
                fontWeight: 500,
                letterSpacing: 3.1,
                lineHeight: 1,
              }}
            >
              VEREDERO.COM
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "IBM Plex Mono",
          data: regular,
          style: "normal",
          weight: 400,
        },
        {
          name: "IBM Plex Mono",
          data: medium,
          style: "normal",
          weight: 500,
        },
        {
          name: "IBM Plex Mono",
          data: semibold,
          style: "normal",
          weight: 600,
        },
      ],
    },
  );
}
