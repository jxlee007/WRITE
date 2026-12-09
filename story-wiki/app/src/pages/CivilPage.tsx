import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Cpu,
  Diamond,
  X,
  Heart,
  MapPin,
  ShieldAlert,
  Globe,
  Terminal,
  Zap,
  Radio,
  Search,
  ExternalLink,
  BookOpen,
  FileText,
  Sparkles,
  GitBranch,
} from 'lucide-react';
import {
  CIVIL_CHARACTERS,
  CIVIL_DECREES,
  CIVIL_ENDINGS,
  CIVIL_GLOSSARY,
  CIVIL_GVD_PILLARS,
  CIVIL_TIMELINE,
  CIVIL_ZONES,
  resolveCivilAsset,
  type CivilCharacter,
  type CivilFaction,
} from '@/data/civil-system';
import { CivilGlitchText } from '@/components/civil/CivilGlitchText';
import { CivilCardPattern, CivilCharacterIcon } from '@/components/civil/CivilCardPattern';

type CivilTab = 'home' | 'characters' | 'locations' | 'about' | 'contact';
type FactionFilter = 'all' | CivilFaction;

const NAV_TABS: Array<{ id: CivilTab; label: string; shortLabel: string }> = [
  { id: 'home', label: 'GVD // HOME', shortLabel: 'GVD // HOME' },
  {
    id: 'characters',
    label: `DB // CHARACTERS (${CIVIL_CHARACTERS.length})`,
    shortLabel: `DB // CAST (${CIVIL_CHARACTERS.length})`,
  },
  { id: 'locations', label: 'MAP // ZONES & DECREES', shortLabel: 'MAP // DECREES' },
  { id: 'about', label: 'LOG // TIMELINE & ENDINGS', shortLabel: 'LOG // TIMELINE' },
  { id: 'contact', label: 'COM // #FOR-CRAZE & GLOSSARY', shortLabel: 'COM // #FOR-CRAZE' },
];

function normalizeTab(value: string | null): CivilTab {
  if (
    value === 'home' ||
    value === 'characters' ||
    value === 'locations' ||
    value === 'about' ||
    value === 'contact'
  ) {
    return value;
  }
  return 'home';
}

export default function CivilPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<CivilTab>(() =>
    normalizeTab(searchParams.get('tab')),
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Characters tab state
  const [faction, setFaction] = useState<FactionFilter>('all');
  const [charQuery, setCharQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [expandedChar, setExpandedChar] = useState<CivilCharacter | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('civil_favs');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Map & Decree Simulator state
  const [selectedZoneId, setSelectedZoneId] = useState<string>(CIVIL_ZONES[0].id);
  const [selectedDecreeId, setSelectedDecreeId] = useState<string>(CIVIL_DECREES[0].id);

  // Timeline / Endings & Comms state
  const [selectedEndingId, setSelectedEndingId] = useState<string>(CIVIL_ENDINGS[0].id);
  const [decryptedSignal, setDecryptedSignal] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState('');

  useEffect(() => {
    setActiveTab(normalizeTab(searchParams.get('tab')));
  }, [searchParams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedChar(null);
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const switchTab = (tab: CivilTab) => {
    setActiveTab(tab);
    setDrawerOpen(false);
    const next = new URLSearchParams(searchParams);
    if (tab === 'home') next.delete('tab');
    else next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  const toggleFav = (id: string) => {
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem('civil_favs', JSON.stringify(next));
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  };

  const factionCounts = useMemo(
    () => ({
      all: CIVIL_CHARACTERS.length,
      awakened: CIVIL_CHARACTERS.filter(c => c.faction === 'awakened').length,
      spirits: CIVIL_CHARACTERS.filter(c => c.faction === 'spirits').length,
      mesh: CIVIL_CHARACTERS.filter(c => c.faction === 'mesh').length,
    }),
    [],
  );

  const filteredCharacters = useMemo(() => {
    return CIVIL_CHARACTERS.filter(c => {
      if (faction !== 'all' && c.faction !== faction) return false;
      if (favoritesOnly && !favorites.includes(c.id)) return false;
      if (!charQuery.trim()) return true;
      const q = charQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.threatLevel.toLowerCase().includes(q)
      );
    });
  }, [faction, favoritesOnly, favorites, charQuery]);

  const filteredGlossary = useMemo(() => {
    if (!glossaryQuery.trim()) return CIVIL_GLOSSARY;
    const q = glossaryQuery.toLowerCase();
    return CIVIL_GLOSSARY.filter(
      g =>
        g.term.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q),
    );
  }, [glossaryQuery]);

  const activeZone = CIVIL_ZONES.find(z => z.id === selectedZoneId) ?? CIVIL_ZONES[0];
  const activeDecree = CIVIL_DECREES.find(d => d.id === selectedDecreeId) ?? CIVIL_DECREES[0];
  const activeEnding = CIVIL_ENDINGS.find(e => e.id === selectedEndingId) ?? CIVIL_ENDINGS[0];

  return (
    <div className="flex-1 min-w-0 flex justify-center">
      <div className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-10 min-w-0 relative">
        {/* Top Breadcrumbs & Quick Cross-links */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-xs font-mono text-muted-foreground">
          <div className="flex items-center gap-2">
            <Link to="/" className="hover:text-foreground transition-colors">
              Wiki
            </Link>
            <span>/</span>
            <Link to="/wiki/civil-ser-vant" className="hover:text-accent transition-colors">
              Civil Ser-vant
            </Link>
            <span>/</span>
            <span className="text-primary">The Mesh (CIVILNET)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/scripts/civil-ser-vant-pilot-script"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border bg-card hover:border-accent/40 hover:text-accent transition-colors"
            >
              <FileText className="h-3 w-3" />
              <span>Pilot Storyboard</span>
            </Link>
            <Link
              to="/scripts/civil-ser-vant-teaser"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border bg-card hover:border-amber-400/40 hover:text-amber-300 transition-colors"
            >
              <Sparkles className="h-3 w-3" />
              <span>60s Teaser</span>
            </Link>
            <Link
              to="/wiki/civil-knowledge-base"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border bg-card hover:border-primary/40 hover:text-primary transition-colors"
            >
              <BookOpen className="h-3 w-3" />
              <span>Full KB</span>
            </Link>
          </div>
        </div>

        {/* Mode Selector Bar + Signature Diamond Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 p-3 rounded-xl border border-accent/30 bg-card/85 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2">
            {NAV_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`px-3 py-1.5 rounded-md font-mono text-xs border transition-all ${
                  activeTab === tab.id
                    ? 'bg-accent text-accent-foreground border-accent font-semibold shadow-[0_0_16px_hsl(180,100%,50%,0.2)]'
                    : 'bg-background/70 border-border text-muted-foreground hover:text-foreground hover:border-accent/40'
                }`}
              >
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(prev => !prev)}
            aria-label="Toggle CIVILNET diamond navigation"
            className={`p-2 rounded border transition-all duration-300 ${
              drawerOpen
                ? 'border-amber-400 bg-amber-400/10 rotate-45'
                : 'border-accent/40 bg-background/80 rotate-0 hover:border-accent'
            }`}
          >
            {drawerOpen ? (
              <X className="h-4 w-4 text-amber-300 -rotate-45" />
            ) : (
              <Diamond className="h-4 w-4 text-accent" />
            )}
          </button>
        </div>

        {/* Diamond Overlay Drawer */}
        {drawerOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end bg-background/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          >
            <nav
              aria-label="CIVILNET Navigation"
              className="w-full max-w-sm h-full bg-card border-l-2 border-accent/40 p-8 flex flex-col justify-between"
              onClick={e => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between border-b border-accent/25 pb-4 mb-6">
                  <span className="font-mono text-2xl font-bold text-accent tracking-wider">
                    CIVIL_NET
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="p-1.5 rounded border border-border text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <ul className="space-y-4">
                  {NAV_TABS.map(tab => (
                    <li key={tab.id}>
                      <button
                        type="button"
                        onClick={() => switchTab(tab.id)}
                        className={`w-full text-left font-mono text-base py-2 px-3 rounded transition-colors ${
                          activeTab === tab.id
                            ? 'text-amber-300 bg-amber-400/10 border-l-4 border-amber-400 font-semibold'
                            : 'text-foreground/80 hover:text-accent hover:bg-muted/40'
                        }`}
                      >
                        {tab.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-xs font-mono text-muted-foreground border-t border-border pt-4">
                SYS.VER.3.2 // KERNEL: CIVILNET
                <br />
                ACTIVE NODE: THE MESH · ADMIRAL_R
              </div>
            </nav>
          </div>
        )}

        {/* ─── TAB 1: GVD // HOME ─────────────────────────────────────────────── */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            <section className="relative overflow-hidden rounded-xl border border-accent/35 bg-card p-8 sm:p-12 text-center shadow-[0_0_40px_hsl(180,100%,50%,0.05)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 bg-accent/10 rounded-full blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl"
              />

              <div className="relative z-10 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-accent/10 border border-accent/30 text-accent font-mono text-xs mb-5">
                  <Cpu className="h-4 w-4 animate-pulse" />
                  <span>THE MESH // KERNEL: CIVILNET</span>
                </div>

                <h1 className="font-mono text-4xl sm:text-6xl font-bold tracking-tight text-wiki-heading mb-4">
                  THE MESH <span className="text-primary">::</span>{' '}
                  <span className="text-accent">CIVILNET</span>
                </h1>

                <p className="font-serif text-lg sm:text-xl text-foreground/85 leading-relaxed mb-8">
                  Governance is no longer human. Enter the age of{' '}
                  <CivilGlitchText text="Admiral R" className="font-mono font-bold text-amber-400" />{' '}
                  and the Decree System—where Upstack compliance clashes with Downstack rebellion.
                </p>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => switchTab('characters')}
                    className="px-6 py-2.5 rounded-md border border-accent text-accent font-mono text-xs font-semibold hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    ENTER_SYSTEM ({CIVIL_CHARACTERS.length} OPERATIVES)
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('locations')}
                    className="px-6 py-2.5 rounded-md border border-amber-400/50 bg-amber-400/10 text-amber-300 font-mono text-xs font-semibold hover:bg-amber-400/20 transition-colors"
                  >
                    SIMULATE DECREES
                  </button>
                </div>
              </div>
            </section>

            {/* GVD Core Gameplay Pillars */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-mono text-lg font-bold text-wiki-heading">
                  Game Vision Document (GVD) — Core Pillars
                </h2>
                <Link
                  to="/wiki/game-vision-document"
                  className="font-mono text-xs text-primary hover:underline"
                >
                  Read Full GVD →
                </Link>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {CIVIL_GVD_PILLARS.map((pillar, i) => (
                  <div
                    key={pillar.title}
                    className="rounded-lg border border-border bg-card p-5 hover:border-accent/40 transition-colors"
                  >
                    <div className="font-mono text-xs text-amber-400 mb-1">
                      PILLAR 0{i + 1}
                    </div>
                    <h3 className="font-mono text-base font-bold text-foreground mb-2">
                      {pillar.title}
                    </h3>
                    <p className="font-serif text-sm text-muted-foreground leading-relaxed">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ─── TAB 2: DB // CHARACTERS ──────────────────────────────────────── */}
        {activeTab === 'characters' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-accent/25 pb-4">
              <div>
                <h1 className="font-mono text-3xl font-bold text-wiki-heading">
                  OPERATIVE DATABASE
                </h1>
                <p className="font-mono text-xs text-amber-400/90 mt-1">
                  ACCESSING {filteredCharacters.length} OF {CIVIL_CHARACTERS.length} UNIFIED FILES ·
                  CLICK CARD TO EXPAND
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFavoritesOnly(prev => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
                    favoritesOnly
                      ? 'bg-destructive/15 text-destructive border-destructive/40'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
                  <span>Saved ({favorites.length})</span>
                </button>

                <div className="relative min-w-[190px]">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={charQuery}
                    onChange={e => setCharQuery(e.target.value)}
                    placeholder="Filter operatives..."
                    aria-label="Filter Civil characters"
                    className="w-full pl-8 pr-3 py-1.5 rounded bg-card border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent/60"
                  />
                </div>
              </div>
            </div>

            {/* Faction Filters */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `All (${factionCounts.all})` },
                  { id: 'awakened', label: `Awakened & Resistance (${factionCounts.awakened})` },
                  { id: 'spirits', label: `The Spirits & Guild (${factionCounts.spirits})` },
                  { id: 'mesh', label: `The Mesh / Triplets (${factionCounts.mesh})` },
                ] as const
              ).map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFaction(f.id)}
                  className={`px-3 py-1 rounded text-xs font-mono border transition-colors ${
                    faction === f.id
                      ? 'bg-primary text-primary-foreground border-primary font-semibold'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-accent/35'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* 4-Column Procedural Pattern Card Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-5 pb-8">
              {filteredCharacters.map(char => {
                const isFav = favorites.includes(char.id);
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => setExpandedChar(char)}
                    className="group relative aspect-[3/4] rounded-lg border border-accent/30 bg-card overflow-hidden flex flex-col items-center justify-center p-4 text-center transition-all duration-300 hover:border-accent hover:shadow-[0_0_24px_hsl(180,100%,50%,0.16)]"
                  >
                    <CivilCardPattern patternIndex={char.patternIndex} />

                    {/* Corner Decals */}
                    <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-amber-400/60" />
                    <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-amber-400/60" />

                    {isFav && (
                      <Heart className="absolute top-2.5 right-2.5 h-3.5 w-3.5 fill-destructive text-destructive z-10" />
                    )}

                    <div className="relative z-10 text-accent/85 group-hover:text-accent group-hover:scale-110 transition-transform mb-3">
                      <CivilCharacterIcon iconName={char.iconName} className="h-10 w-10 sm:h-12 sm:w-12" />
                    </div>

                    <div className="relative z-10 font-mono text-sm font-bold text-wiki-heading group-hover:text-primary transition-colors">
                      {char.name}
                    </div>
                    <div className="relative z-10 font-mono text-xs text-muted-foreground mt-1 line-clamp-1">
                      {char.role}
                    </div>

                    <div className="relative z-10 mt-3 text-[10px] font-mono text-accent/70 uppercase tracking-widest">
                      ID: {char.id.toUpperCase()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ─── TAB 3: MAP // ZONES & DECREES ────────────────────────────────── */}
        {activeTab === 'locations' && (
          <div className="space-y-8">
            <div className="border-b border-accent/25 pb-4">
              <h1 className="font-mono text-3xl font-bold text-wiki-heading">
                MEGACITY SECTORS &amp; DECREE SIMULATOR
              </h1>
              <p className="font-serif text-sm text-muted-foreground mt-1">
                Inspect vertical stratification between Upstack and Downstack and simulate active
                CIVILNET Decrees.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Zone Selector + Detail Card */}
              <div className="space-y-3">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {CIVIL_ZONES.map(zone => (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedZoneId(zone.id)}
                      className={`text-left rounded-lg border p-3.5 transition-all ${
                        selectedZoneId === zone.id
                          ? 'border-accent bg-accent/10 shadow-[0_0_20px_hsl(180,100%,50%,0.1)]'
                          : 'border-border bg-card hover:border-accent/40'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs mb-1">
                        <span className="font-bold text-foreground">{zone.name}</span>
                        <MapPin className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {zone.subtitle}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="rounded-lg border border-border bg-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h2 className="font-mono text-xl font-bold text-wiki-heading">
                      {activeZone.name}
                    </h2>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-muted border border-border text-accent">
                      {activeZone.surveillanceLevel}
                    </span>
                  </div>
                  <p className="font-serif text-sm sm:text-[15px] text-foreground/90 leading-relaxed mb-4">
                    {activeZone.summary}
                  </p>
                  <ul className="space-y-2 font-serif text-sm text-muted-foreground list-disc pl-4 leading-relaxed">
                    {activeZone.highlights.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Abstract Surveillance Grid + Interactive Decree Simulator */}
              <div className="rounded-xl border border-border bg-card p-5 flex flex-col justify-between space-y-5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                      Live Decree Telemetry
                    </div>
                    <h2 className="font-mono text-lg font-bold text-wiki-heading">
                      Rotate Active Civic Decree
                    </h2>
                  </div>
                  <Globe className="h-7 w-7 text-accent/40" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {CIVIL_DECREES.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDecreeId(d.id)}
                      className={`px-3 py-1 rounded font-mono text-xs border transition-colors ${
                        selectedDecreeId === d.id
                          ? 'bg-amber-400/15 text-amber-300 border-amber-400/50 font-semibold'
                          : 'bg-background border-border text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {d.title}
                    </button>
                  ))}
                </div>

                <div className="rounded-lg border border-amber-400/30 bg-background/70 p-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-amber-300 font-bold">{activeDecree.code}</span>
                    <span className="inline-flex items-center gap-1 text-destructive">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      ACTIVE
                    </span>
                  </div>
                  <p className="font-serif text-sm text-foreground/90">{activeDecree.rule}</p>

                  <div className="grid gap-2.5 sm:grid-cols-2 pt-2 border-t border-border/60">
                    <div className="rounded bg-card/80 border border-accent/25 p-2.5">
                      <div className="font-mono text-[10px] text-accent mb-1">UPSTACK STATUS</div>
                      <p className="font-serif text-muted-foreground">
                        {activeDecree.upstackEffect}
                      </p>
                    </div>
                    <div className="rounded bg-card/80 border border-amber-400/25 p-2.5">
                      <div className="font-mono text-[10px] text-amber-300 mb-1">
                        DOWNSTACK REALITY
                      </div>
                      <p className="font-serif text-muted-foreground">
                        {activeDecree.downstackEffect}
                      </p>
                    </div>
                  </div>

                  <div className="rounded bg-primary/10 border border-primary/30 p-2.5">
                    <div className="font-mono text-[10px] text-primary mb-0.5">
                      PROTOCOL WINDOW EXPLOIT
                    </div>
                    <p className="font-serif text-foreground/90">
                      {activeDecree.protocolOpportunity}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 4: LOG // TIMELINE & ENDINGS ──────────────────────────────── */}
        {activeTab === 'about' && (
          <div className="space-y-8">
            <div className="border-b border-accent/25 pb-4">
              <h1 className="font-mono text-3xl font-bold text-wiki-heading">
                ORIGIN_LOGS // 40-YEAR TIMELINE
              </h1>
              <p className="font-serif text-sm text-muted-foreground mt-1">
                From Pre-CIVILNET humanitarian middleware (`Year -40`) to the Illusion State climax
                and post-credits Badge `007` epilogue.
              </p>
            </div>

            <div className="space-y-4">
              {CIVIL_TIMELINE.map(item => (
                <div
                  key={item.era}
                  className="rounded-lg border border-border bg-card p-5 flex gap-4 items-start"
                >
                  <Terminal className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-primary">{item.era}</span>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-muted text-amber-300 border border-border">
                        {item.actTag}
                      </span>
                    </div>
                    <h2 className="font-mono text-base font-bold text-wiki-heading mb-1.5">
                      {item.title}
                    </h2>
                    <p className="font-serif text-sm text-foreground/85 leading-relaxed mb-2.5">
                      {item.summary}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.keyEntities.map(entity => (
                        <span
                          key={entity}
                          className="font-mono text-[10px] px-2 py-0.5 rounded bg-background border border-border text-muted-foreground"
                        >
                          {entity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 4 Branching Endings Explorer */}
            <section className="rounded-xl border border-primary/30 bg-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-primary" />
                <h2 className="font-mono text-lg font-bold text-wiki-heading">
                  Act III Convergence — Four Core Endings
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {CIVIL_ENDINGS.map(ending => (
                  <button
                    key={ending.id}
                    type="button"
                    onClick={() => setSelectedEndingId(ending.id)}
                    className={`px-3 py-1.5 rounded font-mono text-xs border transition-colors ${
                      selectedEndingId === ending.id
                        ? 'bg-primary text-primary-foreground border-primary font-semibold'
                        : 'bg-background border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {ending.title}
                  </button>
                ))}
              </div>

              <div className="rounded-lg border border-border bg-background/70 p-4 space-y-2 text-sm">
                <div className="font-mono text-xs text-accent uppercase">{activeEnding.verb}</div>
                <p className="font-serif text-foreground/90 leading-relaxed">
                  {activeEnding.summary}
                </p>
                <div className="grid gap-3 sm:grid-cols-2 pt-2 text-xs font-serif">
                  <div className="rounded bg-card p-3 border border-border">
                    <span className="font-mono text-primary block mb-1">MESH / KERNEL FATE</span>
                    <span className="text-muted-foreground">{activeEnding.meshFate}</span>
                  </div>
                  <div className="rounded bg-card p-3 border border-border">
                    <span className="font-mono text-amber-300 block mb-1">HUMAN COST</span>
                    <span className="text-muted-foreground">{activeEnding.humanCost}</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ─── TAB 5: COM // #FOR-CRAZE & GLOSSARY ──────────────────────────── */}
        {activeTab === 'contact' && (
          <div className="space-y-8">
            <section className="rounded-xl border border-amber-400/35 bg-card p-6 sm:p-8 text-center">
              <Radio className="h-10 w-10 text-accent mx-auto mb-3 animate-pulse" />
              <h1 className="font-mono text-3xl font-bold text-wiki-heading mb-2">
                {decryptedSignal ? 'SIGNAL DECRYPTED // #FOR-CRAZE' : 'SIGNAL LOST // ENCRYPTED'}
              </h1>
              <p className="font-serif text-sm text-muted-foreground max-w-xl mx-auto mb-5">
                Pirate broadcast relay operated across Downstack blackout frequencies by E-Scoots
                and legacy lab channels.
              </p>

              <button
                type="button"
                onClick={() => setDecryptedSignal(prev => !prev)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-amber-500 text-slate-950 font-mono text-xs font-bold hover:bg-amber-400 transition-colors"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>{decryptedSignal ? 'RE-ENCRYPT_CHANNEL' : 'DECRYPT_FREQUENCY'}</span>
              </button>

              {decryptedSignal && (
                <div className="mt-6 text-left max-w-2xl mx-auto rounded-lg border border-primary/40 bg-background/85 p-5 space-y-2.5 text-sm">
                  <div className="font-mono text-xs text-primary">
                    // TRANSMISSION UNLOCKED — ORIGIN: MOUNTAIN BUNKER RUBBLE + LAB CAM 04
                  </div>
                  <p className="font-serif italic text-foreground/90 leading-relaxed">
                    &quot;The system is moving toward a Human Factors Patch. It prioritizes
                    stability over autonomy. You are not who they say. Return to the
                    beginning.&quot;
                  </p>
                  <p className="font-mono text-xs text-amber-300">
                    POST-CREDITS MATCH: Gloved hand recovered from fortress rubble bearing Badge{' '}
                    <Link to="/wiki/craze" className="underline text-primary">
                      007 (Craze)
                    </Link>{' '}
                    · Cross-ref:{' '}
                    <Link to="/wiki/subject-alpha" className="underline text-accent">
                      Subject Alpha (007: Spy Continue)
                    </Link>
                  </p>
                </div>
              )}
            </section>

            {/* Canonical 10-Term Glossary */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-mono text-lg font-bold text-wiki-heading">
                  Canonical Systems Glossary ({filteredGlossary.length})
                </h2>
                <div className="relative min-w-[200px]">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={glossaryQuery}
                    onChange={e => setGlossaryQuery(e.target.value)}
                    placeholder="Filter glossary terms..."
                    aria-label="Filter Civil glossary"
                    className="w-full pl-8 pr-3 py-1.5 rounded bg-card border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent/60"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {filteredGlossary.map(item => (
                  <div
                    key={item.term}
                    className="rounded-lg border border-border bg-card p-4"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-mono text-sm font-bold text-accent">{item.term}</h3>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        {item.category}
                      </span>
                    </div>
                    <p className="font-serif text-sm text-foreground/90 leading-relaxed">
                      {item.definition}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Expanded Character Modal */}
      {expandedChar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="civil-char-modal-title"
          onClick={() => setExpandedChar(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border-2 border-amber-400/70 bg-card shadow-[0_0_45px_hsl(40,100%,50%,0.18)] overflow-hidden flex flex-col max-h-[88vh]"
            onClick={e => e.stopPropagation()}
          >
            <div className="relative h-56 w-full bg-muted shrink-0 overflow-hidden">
              <img
                src={resolveCivilAsset(expandedChar.imageAsset)}
                alt={expandedChar.name}
                className="w-full h-full object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => setExpandedChar(null)}
                aria-label="Close operative card"
                className="absolute top-3 right-3 p-1.5 rounded bg-background/80 border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-accent/15 text-accent border border-accent/30">
                    {expandedChar.role}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {expandedChar.sourceSet === 'civil-main' ? 'CIVIL-MAIN' : 'SPIRITS / CANON'}
                  </span>
                </div>
                <h2
                  id="civil-char-modal-title"
                  className="font-mono text-2xl font-bold text-amber-300"
                >
                  {expandedChar.name}
                </h2>
              </div>

              <p className="font-serif text-sm text-foreground/85 leading-relaxed">
                {expandedChar.desc}
              </p>

              <div className="rounded border border-border bg-background/60 p-3 font-mono text-[11px] space-y-1">
                <div>
                  <span className="text-muted-foreground">STATUS:</span>{' '}
                  <span className="text-primary">{expandedChar.status}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">THREAT:</span>{' '}
                  <span className="text-amber-300">{expandedChar.threatLevel}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleFav(expandedChar.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-border bg-background hover:border-destructive/50 text-xs font-mono"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      favorites.includes(expandedChar.id)
                        ? 'fill-destructive text-destructive'
                        : 'text-muted-foreground'
                    }`}
                  />
                  <span>{favorites.includes(expandedChar.id) ? 'SAVED' : 'SAVE'}</span>
                </button>

                <Link
                  to={`/wiki/${expandedChar.wikiSlug}`}
                  onClick={() => setExpandedChar(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-primary-foreground font-mono text-xs font-semibold hover:bg-primary/90 transition-colors"
                >
                  <span>Wiki Sheet</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
