import { Link } from 'react-router-dom';
import { Box, Image as ImageIcon, Film, ArrowRight } from 'lucide-react';
import { useCtWorkspace } from '@/hooks/use-ct-workspace';
import { resolveCtPath } from '@/lib/ct-pipeline';

interface StoryStudioEmbedProps {
  storySlug: string;
  storyTitle: string;
}

/**
 * Automatically surfaces visual production outputs from `ct/manifest.json`
 * inside matching Storypedia wiki pages whenever entries match `storySlug`.
 */
export function StoryStudioEmbed({ storySlug, storyTitle }: StoryStudioEmbedProps) {
  const { manifest, lastSyncedAt } = useCtWorkspace();

  const linkedEntries = (manifest?.entries || []).filter(
    (entry) => entry.storySlug === storySlug,
  );

  if (linkedEntries.length === 0) {
    return null;
  }

  const sceneEntry = linkedEntries.find((e) => e.type === 'scene');
  const firstRef = linkedEntries.find((e) => e.type === 'reference');

  return (
    <section className="my-6 rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="font-mono text-xs text-muted-foreground">
          Visual Production · {linkedEntries.length}{' '}
          {linkedEntries.length === 1 ? 'output' : 'outputs'} linked from ct/manifest.json
        </div>
        <Link
          to={`/studio?story=${encodeURIComponent(storySlug)}&tab=gallery`}
          className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline whitespace-nowrap"
        >
          <span>Open in Visual Studio</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <h2 className="font-mono text-base sm:text-lg font-semibold text-foreground mb-3">
        {storyTitle} — Pre-Vis &amp; Reference Outputs
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {linkedEntries.slice(0, 4).map((entry) => (
          <Link
            key={entry.id}
            to={
              entry.type === 'scene'
                ? `/studio?tab=stage&scene=${encodeURIComponent(entry.id)}`
                : `/studio?tab=gallery&story=${encodeURIComponent(storySlug)}`
            }
            className="group flex items-start gap-3 rounded-md border border-border/80 bg-background/60 p-3.5 transition-colors hover:border-primary/40"
          >
            {entry.type === 'reference' ? (
              <img
                src={resolveCtPath(entry.path, lastSyncedAt)}
                alt={entry.title}
                referrerPolicy="no-referrer"
                className="h-14 w-20 rounded object-cover border border-border/60 shrink-0 bg-[#090b0f]"
              />
            ) : (
              <div className="flex h-14 w-20 items-center justify-center rounded border border-border/60 bg-[#090b0f] shrink-0">
                {entry.type === 'scene' ? (
                  <Box className="h-5 w-5 text-primary" />
                ) : (
                  <Film className="h-5 w-5 text-accent" />
                )}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="font-mono text-[11px] text-accent">
                {entry.type === 'scene'
                  ? '3D Scene'
                  : entry.type === 'reference'
                    ? 'Reference Sheet'
                    : 'Video Render'}
                {entry.shotId ? ` · ${entry.shotId}` : ''}
              </div>
              <div className="font-mono text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate mt-0.5">
                {entry.title}
              </div>
              {entry.notes && (
                <p className="font-serif text-xs text-muted-foreground line-clamp-2 mt-1">
                  {entry.notes}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {(sceneEntry || firstRef) && (
        <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap items-center gap-3">
          {sceneEntry && (
            <Link
              to={`/studio?tab=stage&scene=${encodeURIComponent(sceneEntry.id)}`}
              className="inline-flex items-center gap-1.5 rounded bg-primary px-3.5 py-1.5 text-xs font-mono font-semibold text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Launch 3D Scene</span>
            </Link>
          )}
          <Link
            to={`/studio?tab=gallery&story=${encodeURIComponent(storySlug)}`}
            className="inline-flex items-center gap-1.5 rounded border border-border px-3.5 py-1.5 text-xs font-mono text-foreground hover:border-primary/40 hover:text-primary transition-colors whitespace-nowrap"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>View Story Gallery</span>
          </Link>
        </div>
      )}
    </section>
  );
}
