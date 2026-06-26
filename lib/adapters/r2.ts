// Cloudflare R2 Adapter Simulation

export interface R2Adapter {
  upload(key: string, data: ArrayBuffer, contentType: string): Promise<string>;
  getUrl(key: string): string;
}

export const getR2 = (env?: any): R2Adapter => {
  const isDev = process.env.NODE_ENV === 'development';
  
  // Public URL where R2 bucket is exposed
  const bucketDomain = process.env.R2_PUBLIC_DOMAIN || 'https://assets.garimpogamer.com';

  if (!isDev && env?.ASSETS_BUCKET) {
    // Cloudflare R2 Implementation
    return {
      upload: async (key: string, data: ArrayBuffer, contentType: string) => {
        await env.ASSETS_BUCKET.put(key, data, {
          httpMetadata: { contentType },
        });
        return `${bucketDomain}/${key}`;
      },
      getUrl: (key: string) => {
        return `${bucketDomain}/${key}`;
      }
    };
  }

  // Local Dev Implementation (Mock)
  return {
    upload: async (key: string, data: ArrayBuffer, contentType: string) => {
      console.log(`[R2 MOCK] Uploading ${key} (${data.byteLength} bytes)`);
      // Return a fake URL for dev
      return `http://localhost:3000/mock-assets/${key}`;
    },
    getUrl: (key: string) => {
      return `http://localhost:3000/mock-assets/${key}`;
    }
  };
};
