/**
 * Finds the first model file that actually exists. Dev servers often answer
 * missing files with index.html (200), so HTML responses count as missing.
 */
export async function resolveAsset(candidates: string[]): Promise<string | null> {
  for (const url of candidates) {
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
