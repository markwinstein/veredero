import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "veredero.com";
const SITE_URL = `https://${HOST}`;
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const KEY_PATTERN = /^[a-f0-9]{8,128}$/i;

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function readIndexNowKey() {
  const publicDir = join(root, "public");
  const files = readdirSync(publicDir).filter((name) => name.endsWith(".txt"));

  for (const file of files) {
    const key = file.replace(/\.txt$/, "");
    if (!KEY_PATTERN.test(key)) continue;
    const body = readFileSync(join(publicDir, file), "utf8").trim();
    if (body === key) return key;
  }

  throw new Error("IndexNow key file is missing from public/.");
}

function categorySlug(category) {
  return category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function styleSlug(style) {
  return style.toLowerCase().replace(/\s+/g, "-");
}

function catalogUrls() {
  const makers = JSON.parse(
    readFileSync(join(root, "src/data/makers.json"), "utf8"),
  );
  const categories = [
    ...new Set(makers.map((maker) => maker.category).filter(Boolean)),
  ];
  const styles = [
    ...new Set(makers.flatMap((maker) => maker.riding_styles ?? [])),
  ];

  return [
    SITE_URL,
    `${SITE_URL}/makers`,
    `${SITE_URL}/about`,
    `${SITE_URL}/contact`,
    `${SITE_URL}/privacy`,
    ...categories.map(
      (category) => `${SITE_URL}/categories/${categorySlug(category)}`,
    ),
    ...styles.map((style) => `${SITE_URL}/riding/${styleSlug(style)}`),
    ...makers.map((maker) => `${SITE_URL}/makers/${maker.id}`),
  ];
}

function urlsFromSitemapXml(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((match) =>
    match[1].trim(),
  );
}

async function fetchLiveSitemapUrls() {
  const response = await fetch(`${SITE_URL}/sitemap.xml`, {
    headers: { Accept: "application/xml,text/xml;q=0.9,*/*;q=0.8" },
  });
  if (!response.ok) {
    throw new Error(`Sitemap request failed with ${response.status}`);
  }
  const xml = await response.text();
  const urls = urlsFromSitemapXml(xml).filter((url) =>
    url.startsWith(`${SITE_URL}`),
  );
  if (urls.length === 0) {
    throw new Error("Live sitemap contained no veredero.com URLs.");
  }
  return urls;
}

async function collectUrls() {
  try {
    return await fetchLiveSitemapUrls();
  } catch (error) {
    console.warn(
      `Live sitemap unavailable (${error instanceof Error ? error.message : error}). Using catalog URLs.`,
    );
    return catalogUrls();
  }
}

async function submit(key, urlList) {
  const uniqueUrls = [...new Set(urlList)];
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key,
      keyLocation: `${SITE_URL}/${key}.txt`,
      urlList: uniqueUrls,
    }),
  });

  const body = await response.text();
  if (!response.ok) {
    throw new Error(
      `IndexNow submission failed with ${response.status}: ${body || response.statusText}`,
    );
  }

  console.log(
    `Submitted ${uniqueUrls.length} URLs to IndexNow (${response.status}).`,
  );
}

const key = readIndexNowKey();
const urls = await collectUrls();
await submit(key, urls);
