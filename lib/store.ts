import { cache } from "react";
import { unstable_cache } from "next/cache";
import { BlobNotFoundError, head, list, put } from "@vercel/blob";
import { blobName, currentSave, type StableFile } from "@/lib/hrm";

export const BLOB_TAG = "blob";
const DESCRIPTIONS = "descriptions.json";

export function blobConfigured(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

const overwrite = { access: "public", allowOverwrite: true, addRandomSuffix: false } as const;

export async function putStable(stableKey: string, file: Buffer): Promise<void> {
  await put(`stables/${blobName(stableKey)}.json`, file, { ...overwrite, contentType: "application/json" });
}

export async function putImage(horseKey: string, png: Buffer): Promise<void> {
  await put(`horses/${blobName(horseKey)}.png`, png, { ...overwrite, contentType: "image/png" });
}

// list() is a metered Blob "advanced operation": call it once per write, never per page render.
const blobIndex = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const index: Record<string, string> = {};
    let cursor: string | undefined;
    do {
      const page = await list({ cursor, limit: 1000 });
      for (const b of page.blobs) index[b.pathname] = `${b.url}?v=${new Date(b.uploadedAt).getTime()}`;
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return index;
  },
  ["blob-index"],
  { tags: [BLOB_TAG] },
);

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  const res = await fetch(url, init);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Reading ${url} from Blob failed: ${res.status}`);
  return (await res.json()) as T;
}

const parsed = new Map<string, { url: string; data: Promise<unknown> }>();

async function readJson<T>(pathname: string): Promise<T | null> {
  const url = (await blobIndex())[pathname];
  if (!url) return null;
  const hit = parsed.get(pathname);
  if (hit?.url === url) return hit.data as Promise<T | null>;
  const data = fetchJson<T>(url);
  parsed.set(pathname, { url, data });
  data.catch(() => {
    if (parsed.get(pathname)?.data === data) parsed.delete(pathname);
  });
  return data;
}

export const loadStables = cache(async (): Promise<StableFile[]> => {
  if (!blobConfigured()) return [];
  const paths = Object.keys(await blobIndex()).filter((p) => p.startsWith("stables/") && p.endsWith(".json"));
  const stables = await Promise.all(paths.map((p) => readJson<StableFile>(p)));
  return currentSave(stables.filter((s): s is StableFile => s !== null));
});

export const loadImages = cache(async (): Promise<Map<string, string>> => {
  const images = new Map<string, string>();
  if (!blobConfigured()) return images;
  for (const [pathname, url] of Object.entries(await blobIndex())) {
    const m = pathname.match(/^horses\/(.+)\.png$/);
    if (m) images.set(m[1], url);
  }
  return images;
});

export async function readDescriptions(): Promise<Record<string, string>> {
  if (!blobConfigured()) return {};
  return (await readJson<Record<string, string>>(DESCRIPTIONS)) ?? {};
}

export const loadDescriptions = cache(readDescriptions);

async function readDescriptionsFresh(): Promise<Record<string, string>> {
  try {
    const { url } = await head(DESCRIPTIONS);
    return (await fetchJson<Record<string, string>>(`${url}?r=${Date.now()}`, { cache: "no-store" })) ?? {};
  } catch (e) {
    if (e instanceof BlobNotFoundError) return {};
    throw e;
  }
}

export async function writeDescription(key: string, text: string): Promise<void> {
  const descriptions = await readDescriptionsFresh();
  if (text) descriptions[key] = text;
  else delete descriptions[key];
  await put(DESCRIPTIONS, JSON.stringify(descriptions), { ...overwrite, contentType: "application/json" });
}
