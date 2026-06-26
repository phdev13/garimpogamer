import Redis from 'ioredis';

type MemoryEntry = {
  expiresAt: number;
  value: string;
};

const memoryCache = new Map<string, MemoryEntry>();
let redis: Redis | null | undefined;

function getRedis() {
  if (redis !== undefined) return redis;

  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    redis = null;
    return redis;
  }

  redis = new Redis(redisUrl, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
  });

  redis.on('error', (error) => {
    console.warn('[cache] Redis unavailable, using memory fallback:', error.message);
  });

  return redis;
}

export async function cachedJson<T>(
  key: string,
  ttlSeconds: number,
  producer: () => Promise<T>,
): Promise<T> {
  const now = Date.now();
  const local = memoryCache.get(key);
  if (local && local.expiresAt > now) {
    return JSON.parse(local.value) as T;
  }

  const client = getRedis();
  if (client) {
    try {
      if (client.status === 'wait') {
        await client.connect();
      }
      const cached = await client.get(key);
      if (cached) {
        memoryCache.set(key, { value: cached, expiresAt: now + ttlSeconds * 1000 });
        return JSON.parse(cached) as T;
      }
    } catch {
      // Fall through to producer and memory cache.
    }
  }

  const fresh = await producer();
  const serialized = JSON.stringify(fresh);
  memoryCache.set(key, { value: serialized, expiresAt: now + ttlSeconds * 1000 });

  if (client) {
    try {
      await client.set(key, serialized, 'EX', ttlSeconds);
    } catch {
      // Redis cache writes are best effort; the API must keep serving.
    }
  }

  return fresh;
}
