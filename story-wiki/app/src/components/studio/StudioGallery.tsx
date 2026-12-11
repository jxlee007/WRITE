import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Image as ImageIcon, Film, Maximize2, X, ArrowUpRight } from 'lucide-react';
import { resolveCtPath, type CtEntryType, type CtManifestEntry } from '@/lib/ct-pipeline';
import { pagesBySlug } from '@/data/wiki-generated';

interface StudioGalleryProps {
  entries: CtManifestEntry[];
  syncNonce: number;
  storyFilter: string | null;
  onClearStoryFilter: () => void;
  onOpenSceneInStage: (sceneId: string) => void;
}

type GalleryFilter = 'all' | CtEntryType;

function ResilientMediaPreview({
  entry,
  syncNonce,
  onOpenSceneInStage,
}: {
  entry: CtManifestEntry;
  syncNonce: number;
  onOpenSceneInStage: (sceneId: string) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const assetUrl = resolveCtPath(entry.path, syncNonce);

  if (entry.type === 'scene') {
    return (
      <button
        type="button"
        onClick={() => onOpenSceneInStage(entry.id)}
        className="group relative flex h-48 w-full flex-col items-center justify-center bg-[#090b0f] text-left transition-colors hover:bg-[#0e1218]"
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <Box className="relative h-9 w-9 text-primary mb-2 transition-transform group-hover:scale-105" />
        <span className="relative font-mono text-xs text-foreground">Open in 3D Stage</span>
        <span className="relative mt-1 font-mono text-[11px] text-muted-foreground tabular-nums">
          {entry.durationSec ? `${entry.durationSec}s interactive WebGL` : 'Interactive Three.js module'}
        </span>
      </button>
    );
  }

  if (entry.type === 'render') {
    return (
      <div className="relative h-48 w-full bg-[#090b0f] flex items-center justify-center">
        <video
          src={assetUrl}
          controls
          preload="metadata"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (imgFailed) {
    return (
      <div className="flex h-48 w-full flex-col items-center justify-center bg-[#0c1016] px-4 text-center">
        <ImageIcon className="h-7 w-7 text-muted-foreground mb-2" />
        <span className="font-mono text-xs text-foreground">{entry.title}</span>
        <span className="font-mono text-[11px] text-muted-foreground mt-1">{entry.path}</span>
      </div>
    );
  }

  return (
    <div className="relative h-48 w-full bg-[#090b0f] overflow-hidden">
      <img
        src={assetUrl}
        alt={entry.title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
      />
    </div>
  );
}

export function StudioGallery({
  entries,
  syncNonce,
  storyFilter,
  onClearStoryFilter,
  onOpenSceneInStage,
}: StudioGalleryProps) {
  const [typeFilter, setTypeFilter] = useState<GalleryFilter>('all');
  const [lightboxEntry, setLightboxEntry] = useState<CtManifestEntry | null>(null);

  const storyScoped = storyFilter
    ? entries.filter((item) => item.storySlug === storyFilter)
    : entries;

  const visibleEntries =
    typeFilter === 'all'
      ? storyScoped
      : storyScoped.filter((item) => item.type === typeFilter);

  const counts = {
    all: storyScoped.length,
    scene: storyScoped.filter((e) => e.type === 'scene').length,
    reference: storyScoped.filter((e) => e.type === 'reference').length,
    render: storyScoped.filter((e) => e.type === 'render').length,
  };

  const storyTitle = storyFilter ? pagesBySlug.get(storyFilter)?.title || storyFilter : null;

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex flex-wrap items-center gap-1 rounded-md border border-border bg-card p-1">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'scene', label: `3D Scenes (${counts.scene})` },
              { id: 'reference', label: `References (${counts.reference})` },
              { id: 'render', label: `Renders (${counts.render})` },
            ] as { id: GalleryFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`rounded px-3 py-1.5 text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === tab.id
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {storyFilter && (
          <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
            <span>
              Story filter: <strong className="text-foreground">{storyTitle}</strong>
            </span>
            <button
              type="button"
              onClick={onClearStoryFilter}
              className="text-primary hover:underline whitespace-nowrap"
            >
              Show all stories
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-lg border border-border bg-card/60 px-6 py-12 text-center">
          <Film className="mx-auto h-7 w-7 text-muted-foreground mb-3" />
          <h3 className="font-mono text-base font-semibold text-foreground">
            No outputs in this category yet
          </h3>
          <p className="mt-1.5 font-serif text-sm text-muted-foreground max-w-md mx-auto">
            When the Builder registers a new Three.js scene, MCP reference sheet, or FFmpeg video
            render in <code className="font-mono text-xs text-primary">ct/manifest.json</code>, it
            appears here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleEntries.map((entry) => {
            const linkedStory = entry.storySlug ? pagesBySlug.get(entry.storySlug) : undefined;
            const typeLabel =
              entry.type === 'scene'
                ? '3D Scene'
                : entry.type === 'reference'
                  ? 'Reference'
                  : 'Video Render';

            return (
              <article
                key={entry.id}
                className="group flex flex-col rounded-lg border border-border bg-card overflow-hidden transition-colors hover:border-primary/40"
              >
                <ResilientMediaPreview
                  entry={entry}
                  syncNonce={syncNonce}
                  onOpenSceneInStage={onOpenSceneInStage}
                />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground mb-1.5">
                    <span className="text-accent">{typeLabel}</span>
                    {entry.shotId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{entry.shotId}</span>
                      </>
                    )}
                    {entry.resolution && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{entry.resolution}</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-mono text-base font-semibold text-foreground leading-snug">
                    {entry.title}
                  </h3>

                  {entry.notes && (
                    <p className="mt-2 font-serif text-sm text-muted-foreground leading-relaxed flex-1">
                      {entry.notes}
                    </p>
                  )}

                  <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="truncate text-muted-foreground" title={entry.path}>
                      ct/{entry.path}
                    </span>

                    <div className="flex items-center gap-3 shrink-0">
                      {linkedStory && (
                        <Link
                          to={`/wiki/${linkedStory.slug}`}
                          className="inline-flex items-center gap-1 text-accent hover:underline whitespace-nowrap"
                        >
                          <span>{linkedStory.title}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      )}

                      {entry.type === 'scene' ? (
                        <button
                          type="button"
                          onClick={() => onOpenSceneInStage(entry.id)}
                          className="text-primary hover:underline whitespace-nowrap"
                        >
                          Launch 3D
                        </button>
                      ) : entry.type === 'reference' ? (
                        <button
                          type="button"
                          onClick={() => setLightboxEntry(entry)}
                          className="inline-flex items-center gap-1 text-primary hover:underline whitespace-nowrap"
                        >
                          <Maximize2 className="h-3 w-3" />
                          <span>Inspect</span>
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal for Reference Sheets */}
      {lightboxEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxEntry.title}
          onClick={() => setLightboxEntry(null)}
        >
          <div
            className="relative w-full max-w-5xl rounded-lg border border-border bg-card overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
              <div>
                <h3 className="font-mono text-sm sm:text-base font-semibold text-foreground">
                  {lightboxEntry.title}
                </h3>
                <p className="font-mono text-xs text-muted-foreground mt-0.5">
                  ct/{lightboxEntry.path}
                  {lightboxEntry.resolution ? ` · ${lightboxEntry.resolution}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxEntry(null)}
                className="rounded border border-border p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close reference inspector"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-[#090b0f] max-h-[75vh] overflow-auto flex items-center justify-center p-4">
              <img
                src={resolveCtPath(lightboxEntry.path, syncNonce)}
                alt={lightboxEntry.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            {lightboxEntry.notes && (
              <div className="border-t border-border px-5 py-3 font-serif text-sm text-muted-foreground">
                {lightboxEntry.notes}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
