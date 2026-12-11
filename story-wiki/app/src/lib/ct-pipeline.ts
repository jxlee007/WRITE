export type CtEntryType = 'scene' | 'reference' | 'render';

export interface CtCameraSpec {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface CtManifestEntry {
  id: string;
  title: string;
  type: CtEntryType;
  path: string;
  storySlug?: string | null;
  shotId?: string | null;
  camera?: CtCameraSpec;
  durationSec?: number;
  resolution?: string;
  tags?: string[];
  notes?: string;
  updatedAt?: string;
}

export interface CtManifest {
  version: string;
  updatedAt: string;
  defaultSceneId?: string;
  entries: CtManifestEntry[];
}

export interface CtShot {
  id: string;
  title: string;
  storySlug?: string | null;
  sceneId?: string | null;
  startSec?: number;
  endSec?: number;
  cameraStart: [number, number, number];
  cameraEnd: [number, number, number];
  target: [number, number, number];
  fov: number;
  durationSec: number;
  movement: string;
  blockingNotes: string;
  status: string;
  promptId?: string;
}

export interface SemanticLegendItem {
  role: string;
  colorHex: string;
  label: string;
  entity: string;
}

export interface AnimaticShotBeat {
  id: string;
  title: string;
  startSec: number;
  endSec: number;
  fov: number;
  movement: string;
  beatSummary: string;
  camStart?: [number, number, number];
  camEnd?: [number, number, number];
  targetStart?: [number, number, number];
  targetEnd?: [number, number, number];
}

export interface CtShotList {
  project: string;
  updatedAt: string;
  shots: CtShot[];
}

export interface HappyWanPromptSpec {
  id: string;
  title: string;
  shotId: string;
  cameraCue: string;
  visualPrompt: string;
  negativeConstraints: string;
  audioFoley: string;
  rawMarkdown: string;
}

export interface PipelineTaskItem {
  id: string;
  completed: boolean;
  targetFile: string;
  action: string;
  raw: string;
}

export interface ParsedTaskDoc {
  stageNumber: number;
  stageLabel: string;
  tasks: PipelineTaskItem[];
  reviewNotes: string[];
  rawMarkdown: string;
}

export const PIPELINE_STAGES = [
  { number: 1, label: 'Shot List' },
  { number: 2, label: 'Three.js Grey Box' },
  { number: 3, label: 'MCP References' },
  { number: 4, label: 'HappyWan Prompt' },
  { number: 5, label: 'Render & FFmpeg Fix' },
] as const;

export function getCtBaseUrl(): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalized = base.endsWith('/') ? base : `${base}/`;
  return `${normalized}ct/`;
}

export function resolveCtPath(relPath: string, cacheBust?: number): string {
  const clean = relPath.replace(/^\/+/, '').replace(/^ct\//, '');
  const base = getCtBaseUrl();
  const url = `${base}${clean}`;
  return cacheBust ? `${url}?t=${cacheBust}` : url;
}

export function parseTaskMarkdown(markdown: string): ParsedTaskDoc {
  const lines = markdown.split(/\r?\n/);

  let stageNumber = 1;
  let stageLabel = 'Shot List';

  const stageMatch = markdown.match(/CURRENT PIPELINE STAGE:\s*\[?\s*(\d+)\s*:\s*([^\]\n]+)\]?/i);
  if (stageMatch) {
    stageNumber = Math.min(5, Math.max(1, Number(stageMatch[1]) || 1));
    stageLabel = stageMatch[2].trim();
  }

  const tasks: PipelineTaskItem[] = [];
  const reviewNotes: string[] = [];
  let section: 'none' | 'tasks' | 'notes' = 'none';

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (/^##\s+ACTIVE TASKS/i.test(line)) {
      section = 'tasks';
      return;
    }
    if (/^##\s+DIRECTOR REVIEW NOTES/i.test(line)) {
      section = 'notes';
      return;
    }
    if (/^##\s+/.test(line)) {
      section = 'none';
      return;
    }

    if (section === 'tasks') {
      const taskMatch = line.match(/^-\s*\[([ xX])\]\s*(.+)$/);
      if (taskMatch) {
        const completed = taskMatch[1].toLowerCase() === 'x';
        const body = taskMatch[2].trim();
        const targetMatch = body.match(/\*\*Target File:\*\*\s*`?([^`|]+)`?/i);
        const actionMatch = body.match(/\*\*Action:\*\*\s*(.+)$/i);

        tasks.push({
          id: `task-${tasks.length + 1}`,
          completed,
          targetFile: targetMatch ? targetMatch[1].trim() : 'Unassigned target',
          action: actionMatch ? actionMatch[1].trim() : body,
          raw: body,
        });
      }
    } else if (section === 'notes') {
      const noteMatch = line.match(/^-\s+(.+)$/);
      if (noteMatch) {
        reviewNotes.push(noteMatch[1].trim());
      }
    }
  });

  return {
    stageNumber,
    stageLabel,
    tasks,
    reviewNotes,
    rawMarkdown: markdown,
  };
}

export function parsePromptsMarkdown(markdown: string): Record<string, HappyWanPromptSpec> {
  const result: Record<string, HappyWanPromptSpec> = {};
  const sections = markdown.split(/^##\s+/m).slice(1);

  for (const section of sections) {
    const lines = section.split(/\r?\n/);
    const header = (lines[0] || '').trim();
    const headerMatch = header.match(/^([A-Z0-9_-]+)\s*[—–-]\s*(.+)$/);
    const id = headerMatch ? headerMatch[1].trim() : header.split(/\s+/)[0] || 'PROMPT';
    const title = headerMatch ? headerMatch[2].trim() : header;

    const extractField = (label: string) => {
      const re = new RegExp(`^-\\s*\\*\\*${label}:\\*\\*\\s*(.+)$`, 'im');
      const m = section.match(re);
      return m ? m[1].trim().replace(/^`|`$/g, '') : '';
    };

    result[id] = {
      id,
      title,
      shotId: extractField('Shot'),
      cameraCue: extractField('Camera Cue'),
      visualPrompt: extractField('Visual Prompt'),
      negativeConstraints: extractField('Negative / Constraints'),
      audioFoley: extractField('Audio / Foley'),
      rawMarkdown: `## ${section.trim()}`,
    };
  }

  return result;
}

export function formatCoordTuple(coords: [number, number, number]): string {
  return `[${coords.map((n) => Number(n).toFixed(2)).join(', ')}]`;
}

export function formatTimecode(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe - mins * 60;
  const minStr = String(mins).padStart(2, '0');
  const secStr = secs.toFixed(2).padStart(5, '0');
  return `${minStr}:${secStr}`;
}

