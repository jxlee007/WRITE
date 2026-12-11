import { useCallback, useEffect, useState } from 'react';
import {
  parsePromptsMarkdown,
  parseTaskMarkdown,
  resolveCtPath,
  type CtManifest,
  type CtShotList,
  type HappyWanPromptSpec,
  type ParsedTaskDoc,
} from '@/lib/ct-pipeline';

export interface CtWorkspaceState {
  manifest: CtManifest | null;
  shotList: CtShotList | null;
  prompts: Record<string, HappyWanPromptSpec>;
  taskDoc: ParsedTaskDoc | null;
  loading: boolean;
  error: string | null;
  lastSyncedAt: number;
  reload: () => void;
}

export function useCtWorkspace(): CtWorkspaceState {
  const [manifest, setManifest] = useState<CtManifest | null>(null);
  const [shotList, setShotList] = useState<CtShotList | null>(null);
  const [prompts, setPrompts] = useState<Record<string, HappyWanPromptSpec>>({});
  const [taskDoc, setTaskDoc] = useState<ParsedTaskDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncNonce, setSyncNonce] = useState(() => Date.now());

  const reload = useCallback(() => {
    setSyncNonce(Date.now());
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadWorkspace() {
      setLoading(true);
      setError(null);

      try {
        const [manifestRes, shotListRes, promptsRes, taskRes] = await Promise.all([
          fetch(resolveCtPath('manifest.json', syncNonce), { cache: 'no-store' }),
          fetch(resolveCtPath('shot_list.json', syncNonce), { cache: 'no-store' }),
          fetch(resolveCtPath('specs/prompts.md', syncNonce), { cache: 'no-store' }),
          fetch(resolveCtPath('TASK.md', syncNonce), { cache: 'no-store' }),
        ]);

        if (!manifestRes.ok) {
          throw new Error(`Could not load ct/manifest.json (HTTP ${manifestRes.status})`);
        }

        const manifestJson = (await manifestRes.json()) as CtManifest;
        const shotListJson = shotListRes.ok ? ((await shotListRes.json()) as CtShotList) : null;
        const promptsMd = promptsRes.ok ? await promptsRes.text() : '';
        const taskMd = taskRes.ok ? await taskRes.text() : '';

        if (cancelled) return;

        setManifest(manifestJson);
        setShotList(shotListJson);
        setPrompts(promptsMd ? parsePromptsMarkdown(promptsMd) : {});
        setTaskDoc(taskMd ? parseTaskMarkdown(taskMd) : null);
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Failed to load ct/ workspace';
        setError(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadWorkspace();
    return () => {
      cancelled = true;
    };
  }, [syncNonce]);

  return {
    manifest,
    shotList,
    prompts,
    taskDoc,
    loading,
    error,
    lastSyncedAt: syncNonce,
    reload,
  };
}
