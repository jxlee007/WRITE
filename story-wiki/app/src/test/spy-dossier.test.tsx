import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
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
import { Navbar } from '@/components/wiki/Navbar';
import WikiPage from '@/pages/WikiPage';
import ScriptPage from '@/pages/ScriptPage';
import DossierPage from '@/pages/DossierPage';
import DossierCasePage from '@/pages/DossierCasePage';
import DossierCharacterPage from '@/pages/DossierCharacterPage';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds = [0];
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  };
}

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

describe('Dossier components and route integration', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.useFakeTimers();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.useRealTimers();
  });

  it('toggles classification state on click in RedactedText and renders DecryptedText', () => {
    act(() => {
      root.render(
        <div>
          <RedactedText text="Operative [[Agent 007]] active" />
          <DecryptedText text="SHADOW PROTOCOL" animateOn="hover" />
        </div>,
      );
    });

    const btn = container.querySelector('button');
    expect(btn).not.toBeNull();
    expect(btn?.textContent).toBe('Agent 007');
    expect(btn?.getAttribute('aria-label')).toContain('Classified text');

    act(() => {
      btn?.click();
    });

    expect(btn?.getAttribute('aria-label')).toBe('Declassified: Agent 007');
    expect(container.querySelector('.sr-only')?.textContent).toBe('SHADOW PROTOCOL');
  });

  it('keeps Dossier out of Navbar and renders portal card only on 007-spy wiki & scripts', () => {
    act(() => {
      root.render(
        <MemoryRouter
          key="wiki-007"
          initialEntries={['/wiki/007-spy']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Navbar />
          <Routes>
            <Route path="/wiki/:slug" element={<WikiPage />} />
            <Route path="/scripts/:slug" element={<ScriptPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    const nav = container.querySelector('header nav');
    expect(nav?.textContent).toContain('Wiki');
    expect(nav?.textContent).toContain('Scripts');
    expect(nav?.textContent).not.toContain('Dossier');

    expect(container.textContent).toContain('SHADES OF THE SHADOWS');
    expect(container.querySelector('a[href="/dossier"]')).not.toBeNull();
    expect(container.querySelectorAll('.line-through').length).toBe(0);

    // Non-007 wiki page omits portal card
    act(() => {
      root.render(
        <MemoryRouter
          key="wiki-amarta"
          initialEntries={['/wiki/amarta']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/wiki/:slug" element={<WikiPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.querySelector('a[href="/dossier"]')).toBeNull();

    // 007-spy-treatment renders TreatmentReader (#scene-s01) + portal card
    act(() => {
      root.render(
        <MemoryRouter
          key="script-treatment"
          initialEntries={['/scripts/007-spy-treatment']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/scripts/:slug" element={<ScriptPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.querySelector('#scene-s01')).not.toBeNull();
    expect(container.querySelector('a[href="/dossier"]')).not.toBeNull();

    // 007-spy-screenplay renders screenplay + portal card
    act(() => {
      root.render(
        <MemoryRouter
          key="script-screenplay"
          initialEntries={['/scripts/007-spy-screenplay']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/scripts/:slug" element={<ScriptPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.textContent).toContain('Tools & Workflow');
    expect(container.querySelector('a[href="/dossier"]')).not.toBeNull();
  });

  it('filters cases by decade and ₹80 motif and opens 12-operative modal on /dossier', () => {
    act(() => {
      root.render(
        <MemoryRouter
          key="dossier-hub"
          initialEntries={['/dossier']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/dossier" element={<DossierPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(container.textContent).toContain('Displaying 31 of 31 classified case files');
    expect(container.textContent).not.toContain('Decrypting');

    const buttons = Array.from(container.querySelectorAll('button'));
    const decade2000s = buttons.find(b => b.textContent?.includes('2000s (3)'));
    act(() => {
      decade2000s?.click();
    });
    expect(container.textContent).toContain('Displaying 3 of 31 classified case files');

    const motifBtn = buttons.find(b => b.textContent?.includes('₹80 Motif'));
    const resetAllBtn = buttons.find(b => b.textContent?.includes('All (31)'));
    act(() => {
      resetAllBtn?.click();
    });
    act(() => {
      motifBtn?.click();
    });
    expect(container.textContent).toContain('CASE 04H');
    expect(container.textContent).toContain('Recurring Anomaly');

    const rosterBtn = buttons.find(b => b.textContent?.includes('Operative Roster (12)'));
    act(() => {
      rosterBtn?.click();
    });
    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain('[REDACTED]');
    expect(dialog?.textContent).toContain('ZAFAR');
    expect(dialog?.textContent).toContain('BLIND SUPERIOR');
    expect(dialog?.textContent).toContain('VILLAIN PAWHA');
    expect(dialog?.textContent).toContain("PAWHA'S DAUGHTER");
    expect(dialog?.textContent).toContain('POOR CLEANER');
    expect(dialog?.textContent).toContain('RAJAN');
  });

  it('renders DossierCasePage and DossierCharacterPage cleanly with visual and unredact toggles', () => {
    act(() => {
      root.render(
        <MemoryRouter
          key="dossier-case-04h"
          initialEntries={['/dossier/case/04h']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/dossier/case/:id" element={<DossierCasePage />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(container.textContent).toContain('TOP SECRET // 04H');
    expect(container.textContent).toContain('EV-01');
    expect(container.textContent).toContain('Read Scene S21');
    expect(container.querySelector('a[href="/scripts/007-spy-treatment#scene-s21"]')).not.toBeNull();

    act(() => {
      root.render(
        <MemoryRouter
          key="dossier-char-redacted"
          initialEntries={['/dossier/character/redacted']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/dossier/character/:id" element={<DossierCharacterPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(container.textContent).toContain('UNKNOWN THREAT');
    expect(container.querySelector('pre')?.textContent).toContain('X  X');

    const scanBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('Visual Scan'),
    );
    act(() => {
      scanBtn?.click();
    });
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toContain('assets/spy/images/character-placeholder.png');

    const unredactBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('Unredact All'),
    );
    act(() => {
      unredactBtn?.click();
    });
    expect(container.textContent).toContain('Re-Redact Bio');
  });
});
