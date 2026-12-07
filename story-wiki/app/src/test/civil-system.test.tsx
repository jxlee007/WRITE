import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  CIVIL_CHARACTERS,
  CIVIL_DECREES,
  CIVIL_ENDINGS,
  CIVIL_GLOSSARY,
  CIVIL_TIMELINE,
  CIVIL_ZONES,
} from '@/data/civil-system';
import { pagesBySlug } from '@/data/wiki-generated';
import { scriptsBySlug } from '@/data/scripts';
import { Navbar } from '@/components/wiki/Navbar';
import WikiPage from '@/pages/WikiPage';
import ScriptPage from '@/pages/ScriptPage';
import CivilPage from '@/pages/CivilPage';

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

describe('Civil Ser-vant unified data integrity', () => {
  it('contains all 22 unified operatives with valid wiki slugs and local .webp assets', () => {
    expect(CIVIL_CHARACTERS).toHaveLength(22);
    const ids = CIVIL_CHARACTERS.map(c => c.id);
    expect(new Set(ids).size).toBe(22);

    const requiredWikiSlugs = [
      'the-awakened',
      'craze',
      'the-scientist',
      'the-assistant',
      'scout',
      'warden',
      'rigger',
      'mouthpiece',
      'nano-spark',
      'expect-0',
      'viper',
      'badger',
      'languard',
      'killer-bee',
      'glitch-bros',
      'sonar',
      'venus',
      'tremor',
      'admiral-r',
      'triplets',
    ];

    const charSlugs = new Set(CIVIL_CHARACTERS.map(c => c.wikiSlug));
    for (const slug of requiredWikiSlugs) {
      expect(charSlugs.has(slug)).toBe(true);
      expect(pagesBySlug.has(slug)).toBe(true);
    }

    for (const char of CIVIL_CHARACTERS) {
      expect(pagesBySlug.has(char.wikiSlug)).toBe(true);
      expect(char.imageAsset.endsWith('.webp')).toBe(true);
      expect(char.desc.toLowerCase()).not.toContain('unsplash');
    }
  });

  it('includes complete zones, decrees, timeline, endings, glossary, and script links', () => {
    expect(CIVIL_ZONES).toHaveLength(4);
    expect(CIVIL_DECREES).toHaveLength(4);
    expect(CIVIL_TIMELINE).toHaveLength(11);
    expect(CIVIL_ENDINGS).toHaveLength(4);
    expect(CIVIL_GLOSSARY).toHaveLength(10);

    for (const scriptSlug of [
      'civil-ser-vant-pilot-script',
      'civil-ser-vant-teaser',
      'civil-ser-vant-scene-001',
    ]) {
      const script = scriptsBySlug.get(scriptSlug);
      expect(script).toBeDefined();
      for (const linked of script!.linkedSlugs) {
        expect(pagesBySlug.has(linked)).toBe(true);
      }
    }
  });
});

describe('Civil terminal UI and portal isolation', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.clear();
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

  it('keeps /civil out of Navbar and shows CivilPortalCard only on Civil wiki & scripts', () => {
    act(() => {
      root.render(
        <MemoryRouter
          key="civil-wiki"
          initialEntries={['/wiki/civil-ser-vant']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Navbar />
          <Routes>
            <Route path="/wiki/:slug" element={<WikiPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    const nav = container.querySelector('header nav');
    expect(nav?.textContent).not.toContain('Civil');
    expect(nav?.textContent).not.toContain('CIVILNET');

    expect(container.querySelector('a[href="/civil"]')).not.toBeNull();
    expect(container.querySelectorAll('.line-through').length).toBe(0);

    // Non-civil wiki page omits Civil portal card
    act(() => {
      root.render(
        <MemoryRouter
          key="spy-wiki"
          initialEntries={['/wiki/007-spy']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/wiki/:slug" element={<WikiPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.querySelector('a[href="/civil"]')).toBeNull();

    // Teaser & Scene 001 scripts both show Civil portal card
    act(() => {
      root.render(
        <MemoryRouter
          key="civil-teaser"
          initialEntries={['/scripts/civil-ser-vant-teaser']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/scripts/:slug" element={<ScriptPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.querySelector('a[href="/civil"]')).not.toBeNull();
    expect(container.textContent).toContain('Shot 1: The Panoptic Slums');
  });

  it('supports operative modal, localStorage favorites, Decree simulator, endings, and #FOR-CRAZE decrypt', () => {
    act(() => {
      root.render(
        <MemoryRouter
          key="civil-hub"
          initialEntries={['/civil']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/civil" element={<CivilPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    expect(container.textContent).toContain('THE MESH :: CIVILNET');
    expect(container.textContent).toContain('Harbor-Grid MVP Slice');

    // Open DB // CHARACTERS
    const charTab = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('DB // CHARACTERS (22)'),
    );
    act(() => {
      charTab?.click();
    });
    expect(container.textContent).toContain('ACCESSING 22 OF 22 UNIFIED FILES');

    const meshFilter = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('The Mesh / Triplets (4)'),
    );
    act(() => {
      meshFilter?.click();
    });
    expect(container.textContent).toContain('ACCESSING 4 OF 22 UNIFIED FILES');

    const tripletCard = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('Triplet CCC'),
    );
    act(() => {
      tripletCard?.click();
    });

    const modal = container.querySelector('[role="dialog"]');
    expect(modal).not.toBeNull();
    expect(modal?.querySelector('img')?.getAttribute('src')).toContain('assets/civil/A2-P1.webp');
    expect(modal?.querySelector('a[href="/wiki/triplets"]')).not.toBeNull();

    const saveBtn = Array.from(modal!.querySelectorAll('button')).find(b =>
      b.textContent?.includes('SAVE'),
    );
    act(() => {
      saveBtn?.click();
    });
    expect(window.localStorage.getItem('civil_favs')).toContain('triplet_ccc');

    const closeBtn = modal?.querySelector('button[aria-label="Close operative card"]') as HTMLButtonElement | null;
    act(() => {
      closeBtn?.click();
    });

    // Switch to MAP // ZONES & DECREES
    const mapTab = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('MAP // ZONES & DECREES'),
    );
    act(() => {
      mapTab?.click();
    });
    const curfewBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('Curfew+ Lockdown'),
    );
    act(() => {
      curfewBtn?.click();
    });
    expect(container.textContent).toContain('DECREE-11 // CURFEW+');

    // Switch to LOG // TIMELINE & ENDINGS
    const logTab = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('LOG // TIMELINE & ENDINGS'),
    );
    act(() => {
      logTab?.click();
    });
    const dismantleBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('03 // DISMANTLE'),
    );
    act(() => {
      dismantleBtn?.click();
    });
    expect(container.textContent).toContain('Central CIVILNET kernel shut down permanently');

    // Switch to COM // #FOR-CRAZE & GLOSSARY
    const comTab = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('COM // #FOR-CRAZE'),
    );
    act(() => {
      comTab?.click();
    });
    const decryptBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('DECRYPT_FREQUENCY'),
    );
    act(() => {
      decryptBtn?.click();
    });
    expect(container.textContent).toContain('SIGNAL DECRYPTED // #FOR-CRAZE');
    expect(container.querySelector('a[href="/wiki/subject-alpha"]')).not.toBeNull();
  });
});
