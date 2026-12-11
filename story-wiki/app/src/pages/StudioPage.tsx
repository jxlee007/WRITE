import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  RefreshCw,
  Box,
  Images,
  Clapperboard,
  ClipboardCheck,
  AlertTriangle,
} from 'lucide-react';
import { useCtWorkspace } from '@/hooks/use-ct-workspace';
import { StudioThreeViewport } from '@/components/studio/StudioThreeViewport';
import { StudioGallery } from '@/components/studio/StudioGallery';
import { StudioShotInspector } from '@/components/studio/StudioShotInspector';
import { StudioPipelineBoard } from '@/components/studio/StudioPipelineBoard';
import type { CtShot } from '@/lib/ct-pipeline';

type StudioTab = 'stage' | 'gallery' | 'shots' | 'pipeline';

function isValidTab(value: string | null): value is StudioTab {
  return value === 'stage' || value === 'gallery' || value === 'shots' || value === 'pipeline';
}

export default function StudioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { manifest, shotList, prompts, taskDoc, loading, error, lastSyncedAt, reload } =
    useCtWorkspace();

  const paramTab = searchParams.get('tab');
  const paramScene = searchParams.get('scene');
  const paramStory = searchParams.get('story');

  const [activeTab, setActiveTab] = useState<StudioTab>(isValidTab(paramTab) ? paramTab : 'stage');
  const [activeSceneId, setActiveSceneId] = useState<string>(paramScene || '');
  const [cameraRequest, setCameraRequest] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    fov?: number;
    timeSec?: number;
    shotId?: string;
    nonce: number;
  } | null>(null);

  const entries = manifest?.entries || [];
  const scenes = entries.filter((entry) => entry.type === 'scene');
  const shots = shotList?.shots || [];

  // Sync tab when URL query changes
  useEffect(() => {
    if (isValidTab(paramTab)) {
      setActiveTab(paramTab);
    }
  }, [paramTab]);

  // Pick initial or requested scene when manifest loads
  useEffect(() => {
    if (scenes.length === 0) return;
    if (paramScene && scenes.some((s) => s.id === paramScene)) {
      setActiveSceneId(paramScene);
      return;
    }
    if (!activeSceneId || !scenes.some((s) => s.id === activeSceneId)) {
      const preferred =
        manifest?.defaultSceneId && scenes.some((s) => s.id === manifest.defaultSceneId)
          ? manifest.defaultSceneId
          : scenes[0].id;
      setActiveSceneId(preferred);
    }
  }, [scenes, paramScene, activeSceneId, manifest?.defaultSceneId]);

  const handleSelectTab = (tab: StudioTab) => {
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  const handleSelectScene = (sceneId: string) => {
    setActiveSceneId(sceneId);
    const next = new URLSearchParams(searchParams);
    next.set('scene', sceneId);
    setSearchParams(next, { replace: true });
  };

  const handleOpenSceneInStage = (sceneId: string) => {
    setActiveSceneId(sceneId);
    setActiveTab('stage');
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'stage');
    next.set('scene', sceneId);
    setSearchParams(next, { replace: true });
  };

  const handlePreviewShotIn3D = (shot: CtShot) => {
    if (shot.sceneId) {
      setActiveSceneId(shot.sceneId);
    }
    setActiveTab('stage');
    setCameraRequest({
      position: shot.cameraStart,
      target: shot.target,
      fov: shot.fov,
      timeSec: shot.startSec,
      shotId: shot.id,
      nonce: Date.now(),
    });
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'stage');
    if (shot.sceneId) next.set('scene', shot.sceneId);
    setSearchParams(next, { replace: true });
  };

  const handleClearStoryFilter = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('story');
    setSearchParams(next, { replace: true });
  };

  const activeSceneEntry = scenes.find((s) => s.id === activeSceneId) || scenes[0];
  const pendingTasks = taskDoc ? taskDoc.tasks.filter((t) => !t.completed).length : 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10 space-y-8">
      {/* Studio Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-border">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted-foreground tabular-nums">
            <span>ct/ Live Bridge</span>
            {taskDoc && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-primary">
                  Stage {taskDoc.stageNumber}: {taskDoc.stageLabel}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{entries.length} manifest outputs</span>
            <span aria-hidden="true">·</span>
            <span>{shots.length} shots</span>
          </div>

          <h1 className="font-mono text-2xl sm:text-3xl lg:text-4xl font-bold text-wiki-heading tracking-tight">
            Visual Production Studio
          </h1>

          <p className="font-serif text-sm sm:text-base text-foreground/80 max-w-2xl leading-relaxed">
            Live preview workspace reading directly from <code className="font-mono text-xs text-primary">ct/manifest.json</code>{' '}
            and <code className="font-mono text-xs text-primary">TASK.md</code> for interactive Three.js blocking, reference review,
            HappyWan prompt specs, and dual-agent pipeline tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start md:self-auto rounded-md border border-border bg-secondary px-4 py-2 text-xs font-mono text-foreground hover:border-primary/50 hover:text-primary transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Syncing...' : 'Reload Workspace'}</span>
        </button>
      </header>

      {/* Error Recovery Banner */}
      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <h2 className="font-mono text-sm font-semibold text-foreground">
                Unable to load ct/ workspace
              </h2>
              <p className="font-serif text-sm text-muted-foreground mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={reload}
            className="rounded bg-primary px-3.5 py-1.5 text-xs font-mono font-semibold text-primary-foreground hover:bg-primary/90 whitespace-nowrap"
          >
            Retry Sync
          </button>
        </div>
      )}

      {/* Workspace Section Tabs */}
      <nav
        aria-label="Studio sections"
        className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-border/70"
      >
        {(
          [
            { id: 'stage', label: '3D Stage', icon: Box, count: scenes.length },
            { id: 'gallery', label: 'Gallery', icon: Images, count: entries.length },
            { id: 'shots', label: 'Shot List & Prompts', icon: Clapperboard, count: shots.length },
            { id: 'pipeline', label: 'Pipeline & Tasks', icon: ClipboardCheck, count: pendingTasks },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-mono transition-colors border-b-2 -mb-[5px] whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span className="text-[11px] tabular-nums opacity-75">({tab.count})</span>
            </button>
          );
        })}
      </nav>

      {/* Active Workspace View */}
      {activeTab === 'stage' && (
        <div className="space-y-6">
          <StudioThreeViewport
            scenes={scenes}
            activeSceneId={activeSceneId}
            onSelectScene={handleSelectScene}
            syncNonce={lastSyncedAt}
            externalCameraRequest={cameraRequest}
          />

          {activeSceneEntry && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
              <div className="lg:col-span-2 rounded-lg border border-border bg-card p-5">
                <div className="font-mono text-xs text-muted-foreground mb-1">
                  Active Scene Module · ct/{activeSceneEntry.path}
                </div>
                <h2 className="font-mono text-base font-semibold text-foreground">
                  {activeSceneEntry.title}
                </h2>
                {activeSceneEntry.notes && (
                  <p className="mt-2 font-serif text-sm text-foreground/85 leading-relaxed">
                    {activeSceneEntry.notes}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-border bg-card p-5 space-y-2.5 font-mono text-xs">
                <div className="text-muted-foreground">Viewport Controls</div>
                <div className="flex justify-between gap-2 text-foreground/90">
                  <span className="text-muted-foreground">Orbit / Pan / Zoom</span>
                  <span>Mouse Drag · Right · Wheel</span>
                </div>
                <div className="flex justify-between gap-2 text-foreground/90">
                  <span className="text-muted-foreground">Toggle Controls / Play</span>
                  <span>Press H · Space</span>
                </div>
                <div className="flex justify-between gap-2 text-foreground/90 tabular-nums">
                  <span className="text-muted-foreground">Sequence Duration</span>
                  <span>{activeSceneEntry.durationSec ?? 6}s</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'gallery' && (
        <StudioGallery
          entries={entries}
          syncNonce={lastSyncedAt}
          storyFilter={paramStory}
          onClearStoryFilter={handleClearStoryFilter}
          onOpenSceneInStage={handleOpenSceneInStage}
        />
      )}

      {activeTab === 'shots' && (
        <StudioShotInspector
          shots={shots}
          prompts={prompts}
          onPreviewShotIn3D={handlePreviewShotIn3D}
        />
      )}

      {activeTab === 'pipeline' && <StudioPipelineBoard taskDoc={taskDoc} />}
    </div>
  );
}
