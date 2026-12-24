import { promises as fs } from "fs";
import path from "path";

export interface TapPoint {
  xPct: number;
  yPct: number;
  docYPct: number;
  label: string;
  viewport: string;
  ts: string;
}

export interface AnalyticsData {
  visits: number;
  buttonCounts: Record<string, number>;
  taps: TapPoint[];
  lastActiveAt: string | null;
}

const MAX_TAPS = 300;
const ANALYTICS_KEY = "love-bella-analytics-v1";
const DATA_FILE = path.join(process.cwd(), ".data", "analytics.json");

const defaultData = (): AnalyticsData => ({
  visits: 0,
  buttonCounts: {},
  taps: [],
  lastActiveAt: null,
});

function getRedisConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

export function getAnalyticsStorageType(): "kv" | "file" {
  return getRedisConfig() ? "kv" : "file";
}

async function readFromRedis(cfg: { url: string; token: string }): Promise<AnalyticsData | null> {
  try {
    const res = await fetch(`${cfg.url}/get/${encodeURIComponent(ANALYTICS_KEY)}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string | AnalyticsData | null };
    if (!json.result) return null;
    return typeof json.result === "string"
      ? (JSON.parse(json.result) as AnalyticsData)
      : json.result;
  } catch {
    return null;
  }
}

async function writeToRedis(cfg: { url: string; token: string }, data: AnalyticsData): Promise<void> {
  await fetch(`${cfg.url}/set/${encodeURIComponent(ANALYTICS_KEY)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(data)),
    cache: "no-store",
  });
}

async function readFromFile(): Promise<AnalyticsData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<AnalyticsData>;
    return {
      visits: typeof parsed.visits === "number" ? parsed.visits : 0,
      buttonCounts: parsed.buttonCounts && typeof parsed.buttonCounts === "object" ? parsed.buttonCounts : {},
      taps: Array.isArray(parsed.taps) ? parsed.taps : [],
      lastActiveAt: parsed.lastActiveAt ?? null,
    };
  } catch {
    return defaultData();
  }
}

async function writeToFile(data: AnalyticsData): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function getAnalytics(): Promise<AnalyticsData> {
  const redis = getRedisConfig();
  if (redis) {
    const existing = await readFromRedis(redis);
    if (existing) return existing;
    const fresh = defaultData();
    await writeToRedis(redis, fresh);
    return fresh;
  }
  return readFromFile();
}

async function saveAnalytics(data: AnalyticsData): Promise<void> {
  const redis = getRedisConfig();
  if (redis) {
    await writeToRedis(redis, data);
  } else {
    await writeToFile(data);
  }
}

export async function recordVisit(): Promise<AnalyticsData> {
  const data = await getAnalytics();
  data.visits += 1;
  data.lastActiveAt = new Date().toISOString();
  await saveAnalytics(data);
  return data;
}

export async function recordButton(eventKey: string): Promise<AnalyticsData> {
  const data = await getAnalytics();
  const cleanKey = eventKey.trim().slice(0, 80);
  if (cleanKey) {
    data.buttonCounts[cleanKey] = (data.buttonCounts[cleanKey] || 0) + 1;
  }
  data.lastActiveAt = new Date().toISOString();
  await saveAnalytics(data);
  return data;
}

export async function recordTap(tap: Omit<TapPoint, "ts">): Promise<AnalyticsData> {
  const data = await getAnalytics();
  const entry: TapPoint = {
    xPct: Math.max(0, Math.min(100, Number(tap.xPct.toFixed(1)))),
    yPct: Math.max(0, Math.min(100, Number(tap.yPct.toFixed(1)))),
    docYPct: Math.max(0, Math.min(100, Number(tap.docYPct.toFixed(1)))),
    label: tap.label.trim().slice(0, 60) || "page_tap",
    viewport: tap.viewport.trim().slice(0, 24) || "unknown",
    ts: new Date().toISOString(),
  };
  data.taps.push(entry);
  if (data.taps.length > MAX_TAPS) {
    data.taps = data.taps.slice(-MAX_TAPS);
  }
  if (entry.label !== "page_tap") {
    data.buttonCounts[entry.label] = (data.buttonCounts[entry.label] || 0) + 1;
  }
  data.lastActiveAt = entry.ts;
  await saveAnalytics(data);
  return data;
}

export async function resetAnalytics(): Promise<AnalyticsData> {
  const fresh = defaultData();
  await saveAnalytics(fresh);
  return fresh;
}
