import { useState } from "react";
import { Link } from "react-router-dom";
import {
  categoryLabels,
  categoryIcons,
  pagesByCategory,
  type PageCategory,
} from "@/data/wiki-generated";
import { Terminal, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";

const storyCategories: PageCategory[] = ["anime-series", "movie", "short-film"];
const exploreCategories: PageCategory[] = ["world", "theme", "technique", "analysis"];

export default function Index() {
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});

  const toggleExpand = (cat: string) => {
    setExpandedCats(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 lg:py-12">
      {/* Hero */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <Terminal className="h-8 w-8 sm:h-9 sm:w-9 text-primary animate-glow-pulse shrink-0" />
          <h1 className="font-mono text-3xl sm:text-4xl lg:text-5xl font-bold text-wiki-heading">
            Storypedia
          </h1>
        </div>
        <p className="font-serif text-base sm:text-lg lg:text-xl text-foreground/85 leading-relaxed max-w-3xl">
          Welcome to the encyclopedia of my creative universe. Explore stories,
          worlds, and the techniques that bring them to life.
        </p>
        <div className="mt-5 h-px bg-gradient-to-r from-primary/60 via-primary/20 to-transparent" />
      </div>

      {/* Primary Story Pillars — 3 balanced columns on laptops/desktops */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {storyCategories.map((cat) => {
          const pages = pagesByCategory[cat] || [];
          return (
            <section
              key={cat}
              className="flex flex-col rounded-lg border border-border bg-card p-5 sm:p-6 transition-all hover:border-primary/30 hover:shadow-[0_0_24px_hsl(155,100%,50%,0.05)]"
            >
              <div className="flex items-center gap-2.5 mb-4 pb-2.5 border-b border-border/60">
                <span className="text-xl">{categoryIcons[cat]}</span>
                <h2 className="font-mono text-lg sm:text-xl font-semibold text-wiki-heading">
                  {categoryLabels[cat]}
                </h2>
                <span className="ml-auto text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                  {pages.length}
                </span>
              </div>
              <ul className="space-y-1 flex-1">
                {pages.map((page) => (
                  <li key={page.slug}>
                    <Link
                      to={`/wiki/${page.slug}`}
                      className="group flex items-center gap-2 rounded px-2.5 py-1.5 text-[15px] sm:text-base text-muted-foreground transition-colors hover:text-primary hover:bg-primary/5"
                    >
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 -ml-1 group-hover:opacity-100 transition-opacity text-primary" />
                      <span className="font-serif leading-snug">{page.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Worldbuilding & Craft Directory */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-mono text-xs sm:text-sm uppercase tracking-widest text-muted-foreground">
            Worldbuilding, Themes &amp; Craft
          </h2>
          <span className="font-mono text-xs text-primary/70">
            Quick Knowledge Index
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {exploreCategories.map((cat) => {
            const pages = pagesByCategory[cat] || [];
            const isExpanded = !!expandedCats[cat];
            const visiblePages = isExpanded ? pages : pages.slice(0, 6);
            const hasMore = pages.length > 6;

            return (
              <section
                key={cat}
                className="flex flex-col rounded-lg border border-border/80 bg-card/70 p-4 sm:p-5 transition-all hover:border-accent/30"
              >
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/50">
                  <span className="text-lg">{categoryIcons[cat]}</span>
                  <h3 className="font-mono text-sm sm:text-base font-semibold text-wiki-heading">
                    {categoryLabels[cat]}
                  </h3>
                  <span className="ml-auto text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                    {pages.length}
                  </span>
                </div>

                <ul className="space-y-1 flex-1">
                  {visiblePages.map((page) => (
                    <li key={page.slug}>
                      <Link
                        to={`/wiki/${page.slug}`}
                        className="group flex items-center gap-2 rounded px-2 py-1 text-sm sm:text-[15px] text-muted-foreground transition-colors hover:text-accent hover:bg-accent/5"
                      >
                        <ArrowRight className="h-3 w-3 shrink-0 opacity-0 -ml-1 group-hover:opacity-100 transition-opacity text-accent" />
                        <span className="font-serif truncate">{page.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>

                {hasMore && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(cat)}
                    className="mt-3 pt-2 border-t border-border/40 inline-flex items-center gap-1.5 text-xs font-mono text-primary hover:underline self-start"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        <span>Show fewer</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        <span>Show all {pages.length}</span>
                      </>
                    )}
                  </button>
                )}
              </section>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="pt-6 border-t border-border">
        <p className="font-mono text-xs sm:text-sm text-muted-foreground">
          <span className="text-primary font-semibold">
            {Object.values(pagesByCategory).flat().length}
          </span>{" "}
          pages ·{" "}
          <span className="text-primary font-semibold">
            {storyCategories.length + exploreCategories.length}
          </span>{" "}
          indexed sections · <span className="text-primary">∞</span> connections
        </p>
      </div>
    </div>
  );
}
