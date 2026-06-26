// Cloudflare KV Adapter Simulation

export interface KVAdapter {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: any, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
}

// In-memory fallback for development
const localCache = new Map<string, { value: any; expiry: number | null }>();

export const getKV = (env?: any): KVAdapter => {
  const isDev = process.env.NODE_ENV === 'development';
  
  if (!isDev && env?.CACHE_KV) {
    // Cloudflare KV Implementation
    return {
      get: async <T>(key: string) => {
        const data = await env.CACHE_KV.get(key);
        return data ? JSON.parse(data) as T : null;
      },
      set: async (key: string, value: any, ttlSeconds?: number) => {
        if (ttlSeconds) {
          await env.CACHE_KV.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds });
        } else {
          await env.CACHE_KV.put(key, JSON.stringify(value));
        }
      },
      delete: async (key: string) => {
        await env.CACHE_KV.delete(key);
      }
    };
  }

  // Local Dev Implementation
  return {
    get: async <T>(key: string) => {
      const entry = localCache.get(key);
      if (!entry) return null;
      if (entry.expiry && Date.now() > entry.expiry) {
        localCache.delete(key);
        return null;
      }
      return entry.value as T;
    },
    set: async (key: string, value: any, ttlSeconds?: number) => {
      localCache.set(key, {
        value,
        expiry: ttlSeconds ? Date.now() + (ttlSeconds * 1000) : null
      });
    },
    delete: async (key: string) => {
      localCache.delete(key);
    }
  };
};
