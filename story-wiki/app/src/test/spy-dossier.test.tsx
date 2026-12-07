import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import {
  SPY_DOSSIER_CASES,
  SPY_DOSSIER_CHARACTERS,
  dossierCasesById,
} from '@/data/spy-dossier';
import { pagesBySlug } from '@/data/wiki-generated';
import { proseWorksBySlug } from '@/data/prose-generated';
import { scriptsBySlug } from '@/data/scripts';
import { RedactedText } from '@/components/dossier/RedactedSpan';
import { DecryptedText } from '@/components/dossier/DecryptedText';

describe('007 Spy Dossier data integrity', () => {
  it('contains all 31 classified cases (01a-06h) with no Lorem placeholders', () => {
    expect(SPY_DOSSIER_CASES).toHaveLength(31);
    const ids = SPY_DOSSIER_CASES.map(c => c.id);
    expect(new Set(ids).size).toBe(31);
    expect(ids[0]).toBe('01a');
    expect(ids[ids.length - 1]).toBe('06h');

    for (const dossierCase of SPY_DOSSIER_CASES) {
      expect(dossierCase.content.evidence.length).toBeGreaterThan(0);
      expect(dossierCase.visualSupport.keyFrames.length).toBeGreaterThan(0);
      expect(dossierCase.title.toLowerCase()).not.toContain('lorem');
      expect(dossierCase.summary.toLowerCase()).not.toContain('lorem');
    }
  });

  it('resolves all case connections and prose treatment scene links', () => {
    const treatment = proseWorksBySlug.get('007-spy-treatment');
    expect(treatment).toBeDefined();
    const validSceneIds = new Set(treatment!.scenes.map(s => s.sceneId));

    for (const dossierCase of SPY_DOSSIER_CASES) {
      expect(validSceneIds.has(dossierCase.proseSceneId)).toBe(true);
      for (const conn of dossierCase.content.connections) {
        expect(dossierCasesById.has(conn.caseId)).toBe(true);
      }
    }

    expect(dossierCasesById.get('04h')?.has80Motif).toBe(true);
  });

  it('includes all 12 007-Spy operatives with valid wiki slugs and image assets', () => {
    expect(SPY_DOSSIER_CHARACTERS).toHaveLength(12);
    const ids = new Set(SPY_DOSSIER_CHARACTERS.map(c => c.id));
    for (const requiredId of [
      'protagonist',
      'female_friend',
      'indian_officer',
      'american_marshal',
      'mafia_boss',
      'redacted',
      'zafar',
      'blind_superior',
      'villain_pawha',
      'pawhas_daughter',
      'poor_cleaner',
      'rajan',
    ]) {
      expect(ids.has(requiredId)).toBe(true);
    }

    const allowedAssets = new Set([
      'c6138875-a9c0-4dab-a7f1-66a261c7671e.png',
      'e5e860df-ec8c-4f00-bd55-e089ac3cabee.jpg',
      'character-placeholder.png',
    ]);

    for (const char of SPY_DOSSIER_CHARACTERS) {
      expect(pagesBySlug.has(char.wikiSlug)).toBe(true);
      expect(allowedAssets.has(char.imageAsset)).toBe(true);
      expect(char.face.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('wires 007-spy-treatment and 007-spy-screenplay with valid wiki slugs', () => {
    const treatment = scriptsBySlug.get('007-spy-treatment');
    expect(treatment).toBeDefined();
    expect(treatment?.contentMode).toBe('treatment');
    expect(treatment?.proseSlug).toBe('007-spy-treatment');
    for (const slug of treatment!.linkedSlugs) {
      expect(pagesBySlug.has(slug)).toBe(true);
    }

    const screenplay = scriptsBySlug.get('007-spy-screenplay');
    expect(screenplay).toBeDefined();
    expect(screenplay?.contentMode).toBe('screenplay');
    for (const slug of screenplay!.linkedSlugs) {
      expect(pagesBySlug.has(slug)).toBe(true);
    }
  });
});

describe('Dossier interactive components', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('toggles classification state on click in RedactedText', () => {
    act(() => {
      root.render(<RedactedText text="Operative [[Agent 007]] active" />);
    });

    const btn = container.querySelector('button');
    expect(btn).not.toBeNull();
    expect(btn?.textContent).toBe('Agent 007');
    expect(btn?.getAttribute('aria-label')).toContain('Classified text');

    act(() => {
      btn?.click();
    });

    expect(btn?.getAttribute('aria-label')).toBe('Declassified: Agent 007');
  });

  it('renders DecryptedText with accessible text content', () => {
    act(() => {
      root.render(<DecryptedText text="SHADOW PROTOCOL" animateOn="hover" />);
    });

    const sr = container.querySelector('.sr-only');
    expect(sr?.textContent).toBe('SHADOW PROTOCOL');
  });
});
