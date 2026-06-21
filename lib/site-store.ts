import { cloneDefaultSiteData, normalizeSiteData, REMOTE_DATA_KEY, SiteData } from "./site-data";

declare global {
  // Local development fallback only. Vercel serverless instances need Upstash/Vercel KV envs.
  var __siteDataFallback: SiteData | undefined;
}

type UpstashResponse = {
  result?: unknown;
  error?: string;
};

function getRedisConfig() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return null;
  }

  return { url, token };
}

async function redisCommand(command: string[]) {
  const config = getRedisConfig();

  if (!config) {
    throw new Error("Brak konfiguracji KV/Upstash");
  }

  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(command),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`KV zwrocilo status ${response.status}`);
  }

  const payload = (await response.json()) as UpstashResponse;

  if (payload.error) {
    throw new Error(payload.error);
  }

  return payload.result;
}

function readFallbackData() {
  if (!globalThis.__siteDataFallback) {
    globalThis.__siteDataFallback = cloneDefaultSiteData();
  }

  return globalThis.__siteDataFallback;
}

export async function readSiteData() {
  if (!getRedisConfig()) {
    return readFallbackData();
  }

  const result = await redisCommand(["GET", REMOTE_DATA_KEY]);

  if (!result) {
    return cloneDefaultSiteData();
  }

  if (typeof result === "string") {
    return normalizeSiteData({ ...cloneDefaultSiteData(), ...JSON.parse(result) } as SiteData);
  }

  return normalizeSiteData({ ...cloneDefaultSiteData(), ...(result as Partial<SiteData>) } as SiteData);
}

export async function writeSiteData(data: SiteData) {
  const normalizedData = normalizeSiteData({ ...cloneDefaultSiteData(), ...data });

  if (!getRedisConfig()) {
    globalThis.__siteDataFallback = normalizedData;
    return normalizedData;
  }

  await redisCommand(["SET", REMOTE_DATA_KEY, JSON.stringify(normalizedData)]);
  return normalizedData;
}

export function isValidAdminPassword(password: string) {
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "admin123";
  return password === expectedPassword;
}
