import { EARTH_MODEL_CANDIDATES } from '../config/earthAsset';

/**
 * Finds the first Earth model file that actually exists. Dev servers often
 * answer missing files with index.html (200), so HTML responses count as missing.
 */
export async function resolveEarthAsset(): Promise<string | null> {
  for (const url of EARTH_MODEL_CANDIDATES) {
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
      const type = res.headers.get('content-type') ?? '';
      if (res.ok && !type.includes('text/html')) return url;
    } catch {
      /* try next */
    }
  }
  return null;
}
