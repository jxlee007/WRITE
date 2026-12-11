import { availableAssets } from '@/data/wiki-generated';

/**
 * Resolves markdown `assets/...` references against copied files, keeping exact
 * extensions when present and falling back to `.webp` for legacy references.
 */
export function resolveWikiAssetUrl(src: string | undefined): string {
  const raw = src || '';
  if (!raw.includes('assets/')) return raw;

  const parts = raw.split('assets/');
  const rawFilename = parts[parts.length - 1].replace(/^[/\\]+/, '');
  const normalized = rawFilename.replace(/\\/g, '/');
  const webpVariant = normalized.replace(/\.(png|jpg|jpeg)$/i, '.webp');

  let resolvedFilename = normalized;
  if (availableAssets.has(normalized)) {
    resolvedFilename = normalized;
  } else if (availableAssets.has(webpVariant)) {
    resolvedFilename = webpVariant;
  } else if (/\.(png|jpg|jpeg)$/i.test(normalized)) {
    resolvedFilename = webpVariant;
  }

  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.startsWith('/') ? base : `/${base}`;
  const finalBase = cleanBase.endsWith('/') ? cleanBase : `${cleanBase}/`;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}${finalBase}assets/${resolvedFilename}`;
}
