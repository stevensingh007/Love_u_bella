import fs from "node:fs/promises";
import path from "node:path";
import { siteConfig } from "@/lib/config";

export interface BucketListItem {
  id: number;
  text: string;
  done: boolean;
  category: string;
  iconName: string;
}

export const VALID_CATEGORIES = [
  "Travel",
  "Cozy",
  "Life",
  "Adventure",
  "Milestone",
] as const;

export type BucketListCategory = (typeof VALID_CATEGORIES)[number];

export const CATEGORY_ICON_MAP: Record<BucketListCategory, string> = {
  Travel: "compass",
  Cozy: "sparkles",
  Life: "heart",
  Adventure: "map",
  Milestone: "camera",
};

const KV_KEY = "love-bella:bucket-list:v1";
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "bucket-list.json");

function getKvConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    return { url: url.replace(/\/+$/, ""), token };
  }
  return null;
}

export function getStorageType(): "kv" | "file" {
  return getKvConfig() ? "kv" : "file";
}

function getSeedItems(): BucketListItem[] {
  return siteConfig.bucketList.items.map((item, index) => ({
    id: index + 1,
    text: item.text,
    done: item.done,
    category: item.category,
    iconName: item.icon,
  }));
}

async function kvCommand<T = unknown>(
  url: string,
  token: string,
  command: unknown[]
): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`KV request failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) {
    throw new Error(`KV error: ${data.error}`);
  }
  return data.result;
}

async function readKvItems(
  url: string,
  token: string
): Promise<BucketListItem[]> {
  const raw = await kvCommand<string | BucketListItem[] | null>(url, token, [
    "GET",
    KV_KEY,
  ]);

  if (raw) {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed)) {
      return parsed as BucketListItem[];
    }
  }

  const seeded = getSeedItems();
  await writeKvItems(url, token, seeded);
  return seeded;
}

async function writeKvItems(
  url: string,
  token: string,
  items: BucketListItem[]
): Promise<void> {
  await kvCommand(url, token, ["SET", KV_KEY, JSON.stringify(items)]);
}

async function readFileItems(): Promise<BucketListItem[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as BucketListItem[];
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code && code !== "ENOENT") {
      throw err;
    }
  }

  const seeded = getSeedItems();
  await writeFileItems(seeded);
  return seeded;
}

async function writeFileItems(items: BucketListItem[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
}

async function saveBucketList(items: BucketListItem[]): Promise<void> {
  const kv = getKvConfig();
  if (kv) {
    await writeKvItems(kv.url, kv.token, items);
  } else {
    await writeFileItems(items);
  }
}

export async function getBucketList(): Promise<BucketListItem[]> {
  const kv = getKvConfig();
  if (kv) {
    return readKvItems(kv.url, kv.token);
  }
  return readFileItems();
}

export async function toggleBucketListItem(
  id: number
): Promise<BucketListItem[]> {
  const items = await getBucketList();
  const exists = items.some((item) => item.id === id);
  if (!exists) {
    throw new Error(`Bucket list item ${id} not found`);
  }

  const updated = items.map((item) =>
    item.id === id ? { ...item, done: !item.done } : item
  );
  await saveBucketList(updated);
  return updated;
}

export async function addBucketListItem(
  text: string,
  category: string
): Promise<BucketListItem[]> {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > 140) {
    throw new Error("Text must be between 1 and 140 characters");
  }

  const validCategory: BucketListCategory = VALID_CATEGORIES.includes(
    category as BucketListCategory
  )
    ? (category as BucketListCategory)
    : "Travel";

  const items = await getBucketList();
  const nextId =
    items.length > 0 ? Math.max(...items.map((item) => item.id)) + 1 : 1;

  const newItem: BucketListItem = {
    id: nextId,
    text: trimmed,
    done: false,
    category: validCategory,
    iconName: CATEGORY_ICON_MAP[validCategory] || "compass",
  };

  const updated = [...items, newItem];
  await saveBucketList(updated);
  return updated;
}
