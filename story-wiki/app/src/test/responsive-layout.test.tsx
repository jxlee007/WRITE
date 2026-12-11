import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TableOfContents, MobileTableOfContents } from '@/components/wiki/TableOfContents';
import { WikiRenderer } from '@/components/wiki/WikiRenderer';
import { MobileScriptDrawer, ScriptSidebar } from '@/components/scripts/ScriptSidebar';
import { ScriptReader } from '@/components/scripts/ScriptReader';
import ScriptsLayout from '@/layouts/ScriptsLayout';
import { scriptsBySlug } from '@/data/scripts';
import { resolveWikiAssetUrl } from '@/lib/assetUrl';
import Index from '@/pages/Index';
import WikiPage from '@/pages/WikiPage';
import ScriptPage from '@/pages/ScriptPage';
import DossierPage from '@/pages/DossierPage';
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

describe('Responsive UI layout and typography helpers', () => {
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

  it('strips backticks and wikilinks cleanly in TableOfContents and renders at lg+', () => {
    const md = '## 1. Pre-CIVILNET Era (`Year -40` to `Year -30`)\n### See [[Craze|Badge 007]]';

    act(() => {
      root.render(
        <div>
          <MobileTableOfContents content={md} />
          <TableOfContents content={md} />
        </div>,
      );
    });

    const aside = container.querySelector('aside');
    expect(aside?.className).toContain('lg:block');
    expect(aside?.className).not.toContain('hidden xl:block');

    const links = Array.from(aside!.querySelectorAll('nav a')).map(a => a.textContent);
    expect(links).toEqual(['1. Pre-CIVILNET Era (Year -40 to Year -30)', 'See Badge 007']);

    const details = container.querySelector('details');
    expect(details?.className).toContain('lg:hidden');
    expect(details?.textContent).toContain('On this page (2)');
  });

  it('centers Home grid in max-w-7xl with 3-col stories and expandable World & Craft cards', () => {
    act(() => {
      root.render(
        <MemoryRouter
          key="home-responsive"
          initialEntries={['/']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/" element={<Index />} />
          </Routes>
        </MemoryRouter>,
      );
    });

    const wrapper = container.firstElementChild;
    expect(wrapper?.className).toContain('max-w-7xl');
    expect(wrapper?.className).toContain('mx-auto');
    expect(container.querySelector('.lg\\:grid-cols-3')).not.toBeNull();
    expect(container.textContent).toContain('Worldbuilding, Themes & Craft');

    const expandBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('Show all'),
    );
    expect(expandBtn).toBeDefined();
    act(() => {
      expandBtn?.click();
    });
    expect(container.textContent).toContain('Show fewer');
  });

  it('centers WikiPage, ScriptPage, DossierPage, and CivilPage and provides MobileScriptDrawer', () => {
    act(() => {
      root.render(
        <MemoryRouter
          key="wiki-responsive"
          initialEntries={['/wiki/civil-knowledge-base']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/wiki/:slug" element={<WikiPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.firstElementChild?.className).toContain('max-w-7xl');
    expect(container.querySelector('article')?.className).toContain('max-w-[76ch]');

    act(() => {
      root.render(
        <MemoryRouter
          key="script-responsive"
          initialEntries={['/scripts/civil-ser-vant-teaser']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <MobileScriptDrawer />
          <Routes>
            <Route path="/scripts/:slug" element={<ScriptPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.querySelector('.max-w-4xl.mx-auto')).not.toBeNull();

    const drawerBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent?.includes('Scripts Index'),
    );
    expect(drawerBtn).toBeDefined();
    act(() => {
      drawerBtn?.click();
    });
    expect(container.querySelector('aside')).not.toBeNull();

    act(() => {
      root.render(
        <MemoryRouter
          key="dossier-responsive"
          initialEntries={['/dossier']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/dossier" element={<DossierPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.querySelector('.max-w-7xl.mx-auto')).not.toBeNull();

    act(() => {
      root.render(
        <MemoryRouter
          key="civil-responsive"
          initialEntries={['/civil']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/civil" element={<CivilPage />} />
          </Routes>
        </MemoryRouter>,
      );
    });
    expect(container.querySelector('.max-w-7xl.mx-auto')).not.toBeNull();
  });

  it('locks ScriptsLayout desktop viewport with pinned search header and scrollable sidebar list', () => {
    act(() => {
      root.render(
        <MemoryRouter
          key="scripts-layout-lock"
          initialEntries={['/scripts/civil-ser-vant-teaser']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route element={<ScriptsLayout />}>
              <Route path="/scripts/:slug" element={<ScriptPage />} />
            </Route>
          </Routes>
        </MemoryRouter>,
      );
    });

    const shell = container.firstElementChild;
    expect(shell?.className).toContain('lg:h-screen');
    expect(shell?.className).toContain('lg:overflow-hidden');

    const main = container.querySelector('main');
    expect(main?.className).toContain('lg:overflow-y-auto');
    expect(main?.className).toContain('min-h-0');

    const aside = container.querySelector('aside');
    expect(aside?.className).toContain('h-full');
    expect(aside?.className).toContain('overflow-hidden');

    const sidebarNav = aside?.querySelector('nav');
    expect(sidebarNav?.className).toContain('flex-1');
    expect(sidebarNav?.className).toContain('min-h-0');
    expect(sidebarNav?.className).toContain('overflow-y-auto');

    const headerWrapper = aside?.querySelector('.shrink-0');
    expect(headerWrapper).not.toBeNull();
  });

  it('renders ScriptSidebar independently scrollable and wraps AI prompt code blocks without horizontal overflow', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const originalDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    try {
      act(() => {
        root.render(
          <MemoryRouter
            key="sidebar-only"
            initialEntries={['/scripts/civil-ser-vant-teaser']}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <ScriptSidebar />
          </MemoryRouter>,
        );
      });

      const aside = container.querySelector('aside');
      expect(aside?.querySelectorAll('nav a').length).toBeGreaterThan(0);

      const teaser = scriptsBySlug.get('civil-ser-vant-teaser');
      expect(teaser).toBeDefined();

      act(() => {
        root.render(
          <MemoryRouter
            key="teaser-prompts"
            initialEntries={['/scripts/civil-ser-vant-teaser']}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <ScriptReader script={teaser!} />
          </MemoryRouter>,
        );
      });

      const reader = container.querySelector('.script-reader');
      expect(reader?.className).toContain('min-w-0');
      expect(reader?.className).toContain('overflow-x-hidden');

      const pres = Array.from(container.querySelectorAll('pre'));
      expect(pres.length).toBeGreaterThanOrEqual(6);
      for (const pre of pres) {
        expect(pre.className).toContain('whitespace-pre-wrap');
        expect(pre.className).toContain('break-words');
        expect(pre.className).toContain('w-full');
        expect(pre.className).toContain('max-w-full');
      }

      const copyButtons = container.querySelectorAll('button[aria-label="Copy prompt"]');
      expect(copyButtons.length).toBe(pres.length);

      await act(async () => {
        (copyButtons[0] as HTMLButtonElement).click();
        await Promise.resolve();
      });
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(container.querySelector('button[aria-label="Prompt copied"]')).not.toBeNull();

      act(() => {
        root.render(
          <MemoryRouter
            key="wiki-pre-blocks"
            initialEntries={['/']}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <WikiRenderer
              content={[
                '```text',
                'A very long single line prompt description that should wrap cleanly inside the wiki card container.',
                '```',
                '',
                '```',
                '+------+',
                '| MESH |',
                '+------+',
                '```',
              ].join('\n')}
            />
          </MemoryRouter>,
        );
      });

      const wikiPres = Array.from(container.querySelectorAll('pre'));
      expect(wikiPres.length).toBe(2);
      expect(wikiPres[0].className).toContain('whitespace-pre-wrap');
      expect(wikiPres[0].className).toContain('break-words');
      expect(wikiPres[1].className).toContain('whitespace-pre');
      expect(wikiPres[1].className).not.toContain('whitespace-pre-wrap');
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(navigator, 'clipboard', originalDescriptor);
      }
    }
  });

  it('resolves uploaded jpg concept plates natively while preserving legacy webp fallback', () => {
    const conceptUrl = resolveWikiAssetUrl(
      '../../../../../../assets/civil/concepts/earth-fusion-mars-shell-transition.jpg',
    );
    expect(conceptUrl).toContain('assets/civil/concepts/earth-fusion-mars-shell-transition.jpg');
    expect(conceptUrl).not.toContain('.webp');

    const legacyUrl = resolveWikiAssetUrl('../../../../../../assets/civil/ref.jpg');
    expect(legacyUrl).toContain('assets/civil/ref.webp');

    act(() => {
      root.render(
        <MemoryRouter
          key="concept-image-render"
          initialEntries={['/']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <WikiRenderer
            content="![Earth Fusion & Mars Hex Shell | 640px | center](../../../../../../assets/civil/concepts/earth-fusion-mars-shell-transition.jpg)"
          />
        </MemoryRouter>,
      );
    });

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toContain('assets/civil/concepts/earth-fusion-mars-shell-transition.jpg');
  });
});
