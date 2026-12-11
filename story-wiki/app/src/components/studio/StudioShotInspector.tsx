import { useState } from 'react';
import { Copy, Check, Video, Volume2, Camera, AlertCircle } from 'lucide-react';
import {
  formatCoordTuple,
  type CtShot,
  type HappyWanPromptSpec,
} from '@/lib/ct-pipeline';
import { toast } from 'sonner';

interface StudioShotInspectorProps {
  shots: CtShot[];
  prompts: Record<string, HappyWanPromptSpec>;
  onPreviewShotIn3D: (shot: CtShot) => void;
}

export function StudioShotInspector({
  shots,
  prompts,
  onPreviewShotIn3D,
}: StudioShotInspectorProps) {
  const [selectedShotId, setSelectedShotId] = useState<string>(shots[0]?.id || '');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeShot = shots.find((s) => s.id === selectedShotId) || shots[0] || null;
  const activePrompt = activeShot?.promptId ? prompts[activeShot.promptId] : undefined;

  const handleCopy = async (label: string, text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`Copied ${label}`);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    } catch {
      toast.error('Clipboard access unavailable in this browser');
    }
  };

  if (shots.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card/60 px-6 py-12 text-center">
        <Camera className="mx-auto h-7 w-7 text-muted-foreground mb-3" />
        <h3 className="font-mono text-base font-semibold text-foreground">No shots defined</h3>
        <p className="mt-1.5 font-serif text-sm text-muted-foreground max-w-md mx-auto">
          Add shots to <code className="font-mono text-xs text-primary">ct/shot_list.json</code>{' '}
          and matching prompts to <code className="font-mono text-xs text-primary">ct/specs/prompts.md</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Shot List Table (Left 7 cols) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-base font-semibold text-foreground">
            Shot List Specifications
          </h2>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {shots.length} shots · ct/shot_list.json
          </span>
        </div>

        <div className="rounded-lg border border-border bg-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-[11px] font-mono text-muted-foreground">
                <th className="py-3 px-4 font-medium">Shot</th>
                <th className="py-3 px-4 font-medium">Camera Start</th>
                <th className="py-3 px-4 font-medium">Lens / Dur</th>
                <th className="py-3 px-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-sm">
              {shots.map((shot) => {
                const isSelected = activeShot?.id === shot.id;
                return (
                  <tr
                    key={shot.id}
                    onClick={() => setSelectedShotId(shot.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-primary/8 text-foreground'
                        : 'hover:bg-secondary/50 text-foreground/85'
                    }`}
                  >
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-mono text-xs text-primary font-semibold">
                        {shot.id}
                      </div>
                      <div className="font-serif text-sm mt-0.5 leading-snug">{shot.title}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top font-mono text-xs tabular-nums text-muted-foreground whitespace-nowrap">
                      <div>{formatCoordTuple(shot.cameraStart)}</div>
                      <div className="text-[11px] text-accent mt-0.5">
                        → {formatCoordTuple(shot.cameraEnd)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top font-mono text-xs tabular-nums text-muted-foreground whitespace-nowrap">
                      <div>
                        {shot.fov}° · {shot.durationSec}s
                      </div>
                      {typeof shot.startSec === 'number' && typeof shot.endSec === 'number' && (
                        <div className="text-[11px] text-primary/80 mt-0.5">
                          {shot.startSec.toFixed(1)}s – {shot.endSec.toFixed(1)}s
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {shot.status.replace(/-/g, ' ')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {activeShot && (
          <div className="rounded-lg border border-border bg-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs text-muted-foreground tabular-nums">
                  {activeShot.id}
                  {typeof activeShot.startSec === 'number' && typeof activeShot.endSec === 'number'
                    ? ` · ${activeShot.startSec.toFixed(1)}s–${activeShot.endSec.toFixed(1)}s`
                    : ''}
                  {' · '}
                  {activeShot.movement}
                </div>
                <h3 className="font-mono text-base font-semibold text-foreground mt-0.5">
                  {activeShot.title}
                </h3>
              </div>

              {activeShot.sceneId && (
                <button
                  type="button"
                  onClick={() => onPreviewShotIn3D(activeShot)}
                  className="inline-flex items-center gap-1.5 rounded bg-primary px-3.5 py-2 text-xs font-mono font-semibold text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Preview Cut in 3D</span>
                </button>
              )}
            </div>

            <p className="font-serif text-sm text-foreground/85 leading-relaxed">
              {activeShot.blockingNotes}
            </p>

            <div className="pt-3 border-t border-border/60 flex flex-wrap gap-x-6 gap-y-2 text-xs font-mono tabular-nums text-muted-foreground">
              <span>Start: {formatCoordTuple(activeShot.cameraStart)}</span>
              <span>End: {formatCoordTuple(activeShot.cameraEnd)}</span>
              <span>Target: {formatCoordTuple(activeShot.target)}</span>
              <span>FOV: {activeShot.fov}°</span>
            </div>
          </div>
        )}
      </div>

      {/* HappyWan Visual & Audio Prompt Inspector (Right 5 cols) */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-base font-semibold text-foreground">
            HappyWan Prompt Spec
          </h2>
          {activePrompt && (
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  `${activePrompt.id} Full Spec`,
                  activePrompt.rawMarkdown,
                  `full-${activePrompt.id}`,
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-mono text-primary hover:underline whitespace-nowrap"
            >
              {copiedKey === `full-${activePrompt.id}` ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>Copy Full Spec</span>
            </button>
          )}
        </div>

        {activePrompt ? (
          <div className="rounded-lg border border-border bg-card p-5 space-y-5">
            <div className="pb-3 border-b border-border/60">
              <div className="font-mono text-xs text-accent">
                {activePrompt.id} · Shot {activePrompt.shotId || activeShot?.id}
              </div>
              <h3 className="font-mono text-base font-semibold text-foreground mt-0.5">
                {activePrompt.title}
              </h3>
            </div>

            {activePrompt.cameraCue && (
              <div>
                <div className="font-mono text-xs text-muted-foreground mb-1.5">Camera Cue</div>
                <p className="font-serif text-sm text-foreground/90 leading-relaxed">
                  {activePrompt.cameraCue}
                </p>
              </div>
            )}

            {activePrompt.visualPrompt && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-xs text-muted-foreground">Visual Prompt</span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('Visual Prompt', activePrompt.visualPrompt, `vis-${activePrompt.id}`)
                    }
                    className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline whitespace-nowrap"
                  >
                    {copiedKey === `vis-${activePrompt.id}` ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>Copy</span>
                  </button>
                </div>
                <p className="font-serif text-sm text-foreground leading-relaxed">
                  {activePrompt.visualPrompt}
                </p>
              </div>
            )}

            {activePrompt.negativeConstraints && (
              <div className="pt-3 border-t border-border/50">
                <div className="font-mono text-xs text-muted-foreground mb-1.5">
                  Negative / Continuity Constraints
                </div>
                <p className="font-serif text-sm text-muted-foreground leading-relaxed">
                  {activePrompt.negativeConstraints}
                </p>
              </div>
            )}

            {activePrompt.audioFoley && (
              <div className="pt-3 border-t border-border/50">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <Volume2 className="h-3.5 w-3.5 text-accent" />
                    <span>Audio &amp; Foley Direction</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('Audio Prompt', activePrompt.audioFoley, `aud-${activePrompt.id}`)
                    }
                    className="inline-flex items-center gap-1 font-mono text-xs text-primary hover:underline whitespace-nowrap"
                  >
                    {copiedKey === `aud-${activePrompt.id}` ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>Copy</span>
                  </button>
                </div>
                <p className="font-serif text-sm text-foreground/90 leading-relaxed">
                  {activePrompt.audioFoley}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card/60 p-6 text-center">
            <AlertCircle className="mx-auto h-6 w-6 text-muted-foreground mb-2" />
            <p className="font-mono text-xs text-foreground">
              No HappyWan prompt linked for {activeShot?.id}
            </p>
            <p className="font-serif text-sm text-muted-foreground mt-1">
              Add a matching section in <code className="font-mono text-xs">ct/specs/prompts.md</code>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
