import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Copy,
  FileCode2,
  Home,
  Layers,
  Menu,
  Search,
  Server,
  Settings2,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import {
  ALL_WIKI_DOCS,
  CATEGORY_BY_ID,
  DOC_BY_ID,
  LATEST_COMMIT,
  READING_PATHS,
  SCREEN_TO_VIEW,
  WIKI_CATEGORIES,
  WikiCategoryId,
  WikiDoc,
  getDocsByCategory,
  resolveRelativeDocLink,
  searchWikiDocs,
} from '../data/wikiRegistry';
import { MarkdownRenderer } from './MarkdownRenderer';

interface DocsViewProps {
  onNavigate: (viewKey: string) => void;
  onNotify: (tone: 'ok' | 'error', title: string, description?: string) => void;
}

const AUDIENCE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'user', label: 'User' },
  { id: 'developer', label: 'Developer' },
  { id: 'operator', label: 'Operator' },
];

const CATEGORY_ICONS: Record<WikiCategoryId, React.ComponentType<any>> = {
  'start-here': Compass,
  overview: Layers,
  'getting-started': Terminal,
  'user-guide': BookOpen,
  features: ArrowUpRight,
  frontend: FileCode2,
  backend: Server,
  operations: Settings2,
  maintainer: Wrench,
};

function formatAudience(audience: string[]): string {
  if (!audience.length) return 'Reference';
  return audience
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    .join(' · ');
}

function splitEndpointBadge(endpoint: string): { method: string; path: string } | null {
  const match = endpoint.trim().match(/^(GET|POST|PATCH|PUT|DELETE)\s+(.+)$/);
  if (!match) return null;
  return { method: match[1], path: match[2] };
}

export function DocsView({ onNavigate, onNotify }: DocsViewProps) {
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<string | null>>([null]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'start-here': true,
    overview: true,
    'getting-started': true,
    'user-guide': true,
    features: false,
    frontend: false,
    backend: false,
    operations: false,
    maintainer: false,
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const articleTopRef = useRef<HTMLDivElement | null>(null);

  const activeDoc = activeDocId ? DOC_BY_ID[activeDocId] || null : null;

  const searchResults = useMemo(
    () => searchWikiDocs(ALL_WIKI_DOCS, searchQuery, audienceFilter),
    [searchQuery, audienceFilter]
  );

  const visibleDocIds = useMemo(
    () => new Set(searchResults.map((r) => r.doc.id)),
    [searchResults]
  );

  const isFiltering = searchQuery.trim().length > 0 || audienceFilter !== 'all';

  const openDoc = useCallback(
    (docId: string | null, anchor?: string, skipHistory = false) => {
      setActiveDocId(docId);
      setMobileNavOpen(false);
      if (docId) {
        const doc = DOC_BY_ID[docId];
        if (doc) {
          setExpandedCategories((prev) => ({ ...prev, [doc.categoryId]: true }));
        }
      }
      if (!skipHistory) {
        setHistory((prev) => {
          const next = prev.slice(0, historyIndex + 1);
          if (next[next.length - 1] !== docId) {
            next.push(docId);
            setHistoryIndex(next.length - 1);
          }
          return next;
        });
      }
      requestAnimationFrame(() => {
        if (anchor) {
          const el = document.getElementById(anchor);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setActiveHeadingId(anchor);
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (articleTopRef.current) {
          articleTopRef.current.scrollTop = 0;
        }
      });
    },
    [historyIndex]
  );

  const handleHistoryBack = () => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    openDoc(history[nextIdx], undefined, true);
  };

  const handleHistoryForward = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    openDoc(history[nextIdx], undefined, true);
  };

  const handleNavigateLink = useCallback(
    (href: string) => {
      if (href.startsWith('#')) {
        const id = href.slice(1);
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setActiveHeadingId(id);
        }
        return;
      }
      const fromPath = activeDoc ? activeDoc.path : 'README.md';
      const resolved = resolveRelativeDocLink(fromPath, href);
      if (resolved) {
        openDoc(resolved.doc.id, resolved.anchor);
      } else {
        onNotify('error', 'Document not found', `No wiki page matches "${href}".`);
      }
    },
    [activeDoc, openDoc, onNotify]
  );

  // Keyboard shortcut: "/" or Cmd/Ctrl+K focuses docs search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll-spy for sticky "On this page" table of contents
  useEffect(() => {
    if (!activeDoc || activeDoc.headings.length === 0) {
      setActiveHeadingId('');
      return;
    }
    setActiveHeadingId(activeDoc.headings[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveHeadingId(visible[0].target.id);
        }
      },
      { rootMargin: '-84px 0px -68% 0px', threshold: [0, 1] }
    );

    const timer = setTimeout(() => {
      activeDoc.headings.forEach((h) => {
        const el = document.getElementById(h.id);
        if (el) observer.observe(el);
      });
    }, 60);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [activeDoc]);

  const { prevDoc, nextDoc } = useMemo(() => {
    if (!activeDoc) return { prevDoc: null, nextDoc: null };
    const idx = ALL_WIKI_DOCS.findIndex((d) => d.id === activeDoc.id);
    return {
      prevDoc: idx > 0 ? ALL_WIKI_DOCS[idx - 1] : null,
      nextDoc: idx >= 0 && idx < ALL_WIKI_DOCS.length - 1 ? ALL_WIKI_DOCS[idx + 1] : null,
    };
  }, [activeDoc]);

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  async function handleCopyRaw() {
    if (!activeDoc) return;
    try {
      await navigator.clipboard.writeText(activeDoc.raw);
      setCopiedRaw(true);
      onNotify('ok', 'Markdown copied', `${activeDoc.path} copied to clipboard.`);
      setTimeout(() => setCopiedRaw(false), 1800);
    } catch {
      onNotify('error', 'Clipboard unavailable', 'Unable to copy markdown in this browser context.');
    }
  }

  function handleCopyAnchor(anchorId: string) {
    setActiveHeadingId(anchorId);
    const el = document.getElementById(anchorId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const label = activeDoc ? `${activeDoc.path}#${anchorId}` : `#${anchorId}`;
    navigator.clipboard?.writeText(label).catch(() => {});
    onNotify('ok', 'Section reference copied', label);
  }

  const primaryScreenAction = activeDoc?.screens
    .map((s) => SCREEN_TO_VIEW[s])
    .find(Boolean);

  function renderCategoryTreeItems(categoryId: WikiCategoryId) {
    const allInCat = getDocsByCategory(categoryId);
    const filteredInCat = isFiltering
      ? allInCat.filter((d) => visibleDocIds.has(d.id))
      : allInCat;

    if (categoryId === 'backend') {
      const grouped = new Map<string, WikiDoc[]>();
      filteredInCat.forEach((doc) => {
        const key = doc.subgroup || 'Other endpoints';
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key)!.push(doc);
      });
      return Array.from(grouped.entries()).map(([groupLabel, docs]) => (
        <div key={groupLabel} className="docs-subgroup">
          <div className="docs-subgroup-label">{groupLabel}</div>
          {docs.map((doc) => (
            <button
              key={doc.id}
              type="button"
              className={`docs-tree-link${activeDocId === doc.id ? ' active' : ''}`}
              onClick={() => openDoc(doc.id)}
              title={doc.title}
            >
              <span className="truncate">{doc.title}</span>
            </button>
          ))}
        </div>
      ));
    }

    return filteredInCat.map((doc) => (
      <button
        key={doc.id}
        type="button"
        className={`docs-tree-link${activeDocId === doc.id ? ' active' : ''}`}
        onClick={() => openDoc(doc.id)}
        title={doc.title}
      >
        <span className="truncate">{doc.title}</span>
      </button>
    ));
  }

  const sidebarContent = (
    <>
      <div className="docs-rail-search">
        <div className="docs-search-box">
          <Search size={14} className="docs-search-icon" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            className="docs-search-input"
            placeholder="Search docs, endpoints…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search documentation"
          />
          {searchQuery ? (
            <button
              type="button"
              className="docs-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          ) : (
            <kbd className="docs-search-kbd" aria-hidden="true">/</kbd>
          )}
        </div>

        <div className="segmented docs-audience-bar" role="tablist" aria-label="Filter by audience">
          {AUDIENCE_FILTERS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={audienceFilter === opt.id}
              className={`segmented-btn${audienceFilter === opt.id ? ' active' : ''}`}
              onClick={() => setAudienceFilter(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <nav className="docs-tree" aria-label="Documentation categories">
        <button
          type="button"
          className={`docs-home-btn${activeDocId === null ? ' active' : ''}`}
          onClick={() => openDoc(null)}
        >
          <Home size={14} aria-hidden="true" />
          <span>Documentation home</span>
          <span className="docs-tree-count tabular">{ALL_WIKI_DOCS.length}</span>
        </button>

        {WIKI_CATEGORIES.map((cat) => {
          const allInCat = getDocsByCategory(cat.id);
          const matchingCount = isFiltering
            ? allInCat.filter((d) => visibleDocIds.has(d.id)).length
            : allInCat.length;

          if (isFiltering && matchingCount === 0) return null;

          const isExpanded = isFiltering ? true : Boolean(expandedCategories[cat.id]);
          const Icon = CATEGORY_ICONS[cat.id];

          return (
            <div key={cat.id} className="docs-category-group">
              <button
                type="button"
                className="docs-category-toggle"
                onClick={() => toggleCategory(cat.id)}
                aria-expanded={isExpanded}
              >
                {isExpanded ? (
                  <ChevronDown size={13} className="docs-chevron" aria-hidden="true" />
                ) : (
                  <ChevronRight size={13} className="docs-chevron" aria-hidden="true" />
                )}
                <Icon size={13} className="docs-cat-icon" aria-hidden="true" />
                <span className="docs-cat-label truncate">{cat.shortLabel}</span>
                <span className="docs-tree-count tabular">{matchingCount}</span>
              </button>

              {isExpanded && (
                <div className="docs-category-items">
                  {renderCategoryTreeItems(cat.id)}
                </div>
              )}
            </div>
          );
        })}

        {isFiltering && searchResults.length === 0 && (
          <div className="docs-rail-empty">
            No matching pages. Try clearing your filter.
          </div>
        )}
      </nav>
    </>
  );

  return (
    <div className="docs-root">
      {/* Compact mobile toggle bar */}
      <div className="docs-mobile-bar">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setMobileNavOpen(true)}
        >
          <Menu size={14} aria-hidden="true" />
          <span>Browse docs ({ALL_WIKI_DOCS.length})</span>
        </button>
        {activeDoc && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => openDoc(null)}
          >
            All categories
          </button>
        )}
      </div>

      {/* Mobile slide-over drawer */}
      {mobileNavOpen && (
        <div
          className="docs-drawer-backdrop"
          onClick={() => setMobileNavOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Documentation navigation"
        >
          <div className="docs-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="docs-drawer-header">
              <span className="panel-title">Documentation</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close docs navigation"
              >
                <X size={18} />
              </button>
            </div>
            <div className="docs-drawer-body">{sidebarContent}</div>
          </div>
        </div>
      )}

      <div className="docs-layout">
        {/* Sticky left navigation rail */}
        <aside className="docs-rail" aria-label="Wiki index">
          {sidebarContent}
        </aside>

        {/* Main reading / directory canvas */}
        <div className="docs-main" ref={articleTopRef}>
          {searchQuery.trim().length > 0 && !activeDoc ? (
            <section className="docs-surface">
              <div className="docs-home-header">
                <h1 className="page-title">Search results</h1>
                <div className="meta-line">
                  <span className="tabular">{searchResults.length} matching pages</span>
                  <span className="meta-sep" aria-hidden="true">·</span>
                  <span>Query: “{searchQuery.trim()}”</span>
                  {audienceFilter !== 'all' && (
                    <>
                      <span className="meta-sep" aria-hidden="true">·</span>
                      <span>Audience: {formatAudience([audienceFilter])}</span>
                    </>
                  )}
                </div>
              </div>

              {searchResults.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-title">No documentation matched your search</div>
                  <div className="empty-desc">
                    Try searching for an API endpoint (like <code>/api/v1/alerts</code>), a screen name, or switch the audience filter back to All.
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSearchQuery('');
                      setAudienceFilter('all');
                    }}
                  >
                    Reset search and filters
                  </button>
                </div>
              ) : (
                <div className="docs-search-results">
                  {searchResults.map(({ doc, snippet }) => (
                    <button
                      key={doc.id}
                      type="button"
                      className="docs-search-row"
                      onClick={() => openDoc(doc.id)}
                    >
                      <div className="docs-search-row-head">
                        <span className="docs-search-row-title">{doc.title}</span>
                        <span className="meta-line">
                          <span>{CATEGORY_BY_ID[doc.categoryId].shortLabel}</span>
                          {doc.subgroup && (
                            <>
                              <span className="meta-sep" aria-hidden="true">·</span>
                              <span>{doc.subgroup}</span>
                            </>
                          )}
                          <span className="meta-sep" aria-hidden="true">·</span>
                          <span className="tabular">{doc.readMinutes} min read</span>
                        </span>
                      </div>
                      <p className="docs-search-row-snippet">{snippet}</p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          ) : !activeDoc ? (
            /* Documentation Home / Category Directory */
            <div className="docs-home">
              <section className="docs-hero-card">
                <div className="docs-hero-content">
                  <h1 className="docs-hero-title">Threat-Sentinel Documentation</h1>
                  <p className="docs-hero-subtitle">
                    Complete product guides, architecture diagrams, FastAPI endpoint references, and operational runbooks sourced directly from the repository wiki.
                  </p>
                  <div className="meta-line">
                    <span className="tabular">{ALL_WIKI_DOCS.length} pages</span>
                    <span className="meta-sep" aria-hidden="true">·</span>
                    <span className="tabular">{WIKI_CATEGORIES.length} categories</span>
                    <span className="meta-sep" aria-hidden="true">·</span>
                    <span>User, developer &amp; operator guides</span>
                    {LATEST_COMMIT && (
                      <>
                        <span className="meta-sep" aria-hidden="true">·</span>
                        <span className="mono">commit {LATEST_COMMIT}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="docs-hero-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openDoc('OVERVIEW-ARCHITECTURE')}
                  >
                    Start with architecture
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      const readme = ALL_WIKI_DOCS.find((d) => d.path === 'README.md');
                      if (readme) openDoc(readme.id);
                    }}
                  >
                    Read wiki overview
                  </button>
                </div>
              </section>

              {/* Reading paths */}
              <section aria-label="Recommended reading paths">
                <div className="docs-section-head">
                  <h2 className="docs-section-title">Reading paths</h2>
                  <p className="docs-section-desc">
                    Jump straight to the right starting point for your role.
                  </p>
                </div>
                <div className="docs-paths-grid">
                  {READING_PATHS.map((path) => (
                    <button
                      key={path.id}
                      type="button"
                      className="docs-path-card"
                      onClick={() => openDoc(path.docId)}
                    >
                      <span className="docs-path-meta">{path.audience}</span>
                      <span className="docs-path-title">{path.title}</span>
                      <span className="docs-path-desc">{path.description}</span>
                      <span className="docs-path-cta">
                        <span>{path.targetLabel}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Category directory */}
              <section aria-label="All wiki categories">
                <div className="docs-section-head">
                  <h2 className="docs-section-title">Browse by category</h2>
                  <p className="docs-section-desc">
                    {audienceFilter === 'all'
                      ? 'Every markdown page in the wiki folder, organized by domain.'
                      : `Filtered to ${formatAudience([audienceFilter])} audience documentation.`}
                  </p>
                </div>
                <div className="docs-cat-grid">
                  {WIKI_CATEGORIES.map((cat) => {
                    const docs = getDocsByCategory(cat.id).filter(
                      (d) => !isFiltering || visibleDocIds.has(d.id)
                    );
                    if (isFiltering && docs.length === 0) return null;
                    const Icon = CATEGORY_ICONS[cat.id];
                    const previewDocs = docs.slice(0, 4);

                    return (
                      <div key={cat.id} className="docs-cat-card">
                        <div className="docs-cat-card-head">
                          <div className="docs-cat-card-title-row">
                            <Icon size={16} className="docs-cat-card-icon" aria-hidden="true" />
                            <h3 className="docs-cat-card-title">{cat.label}</h3>
                          </div>
                          <span className="docs-cat-card-count tabular">
                            {docs.length} {docs.length === 1 ? 'page' : 'pages'}
                          </span>
                        </div>
                        <p className="docs-cat-card-desc">{cat.description}</p>
                        <div className="docs-cat-links">
                          {previewDocs.map((doc) => (
                            <button
                              key={doc.id}
                              type="button"
                              className="docs-cat-link-row"
                              onClick={() => openDoc(doc.id)}
                            >
                              <span className="truncate">{doc.title}</span>
                              <ChevronRight size={13} aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                        {docs.length > 4 && (
                          <button
                            type="button"
                            className="link-btn docs-cat-more"
                            onClick={() => {
                              setExpandedCategories((prev) => ({ ...prev, [cat.id]: true }));
                              openDoc(docs[0].id);
                            }}
                          >
                            View all {docs.length} pages
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          ) : (
            /* Article Reader View */
            <div className="docs-article-layout">
              <article className="docs-article-card">
                <div className="docs-article-toolbar">
                  <div className="docs-article-crumbs">
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => openDoc(null)}
                    >
                      Docs
                    </button>
                    <span className="meta-sep" aria-hidden="true">/</span>
                    <span className="text-muted">
                      {CATEGORY_BY_ID[activeDoc.categoryId].shortLabel}
                    </span>
                    {activeDoc.subgroup && (
                      <>
                        <span className="meta-sep" aria-hidden="true">/</span>
                        <span className="text-muted">{activeDoc.subgroup}</span>
                      </>
                    )}
                  </div>

                  <div className="docs-article-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      disabled={historyIndex <= 0}
                      onClick={handleHistoryBack}
                      aria-label="Previous visited page"
                      title="Back"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      disabled={historyIndex >= history.length - 1}
                      onClick={handleHistoryForward}
                      aria-label="Next visited page"
                      title="Forward"
                    >
                      <ArrowRight size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={handleCopyRaw}
                    >
                      {copiedRaw ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                      <span>{copiedRaw ? 'Copied' : 'Copy MD'}</span>
                    </button>
                    {primaryScreenAction && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onNavigate(primaryScreenAction.viewKey)}
                      >
                        <span>Open {primaryScreenAction.label}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <header className="docs-article-header">
                  <h1 className="docs-article-title">{activeDoc.title}</h1>
                  <div className="meta-line">
                    <span>{formatAudience(activeDoc.audience)}</span>
                    <span className="meta-sep" aria-hidden="true">·</span>
                    <span className="tabular">{activeDoc.readMinutes} min read</span>
                    <span className="meta-sep" aria-hidden="true">·</span>
                    <span className="mono">{activeDoc.path}</span>
                    {activeDoc.verifiedAtCommit && (
                      <>
                        <span className="meta-sep" aria-hidden="true">·</span>
                        <span className="mono">commit {activeDoc.verifiedAtCommit}</span>
                      </>
                    )}
                  </div>

                  {activeDoc.endpoints.length > 0 && (
                    <div className="docs-endpoints-strip">
                      <span className="docs-endpoints-label">Endpoints</span>
                      <div className="docs-endpoints-list">
                        {activeDoc.endpoints.slice(0, 8).map((ep) => {
                          const parsed = splitEndpointBadge(ep);
                          return (
                            <span key={ep} className="docs-endpoint-item mono">
                              {parsed ? (
                                <>
                                  <span className={`http-method ${parsed.method}`}>
                                    {parsed.method}
                                  </span>{' '}
                                  <span>{parsed.path}</span>
                                </>
                              ) : (
                                ep
                              )}
                            </span>
                          );
                        })}
                        {activeDoc.endpoints.length > 8 && (
                          <span className="text-muted" style={{ fontSize: '12px' }}>
                            +{activeDoc.endpoints.length - 8} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </header>

                <MarkdownRenderer
                  markdown={activeDoc.body}
                  onNavigateLink={handleNavigateLink}
                  onAnchorCopied={handleCopyAnchor}
                />

                {activeDoc.sources.length > 0 && (
                  <footer className="docs-sources-footer">
                    <div className="docs-sources-title">Referenced source files</div>
                    <div className="docs-sources-list">
                      {activeDoc.sources.map((src) => (
                        <code key={src} className="doc-inline-code">
                          {src}
                        </code>
                      ))}
                    </div>
                  </footer>
                )}

                <nav className="docs-pager" aria-label="Adjacent pages">
                  {prevDoc ? (
                    <button
                      type="button"
                      className="docs-pager-btn"
                      onClick={() => openDoc(prevDoc.id)}
                    >
                      <span className="docs-pager-label">
                        <ArrowLeft size={13} aria-hidden="true" />
                        <span>Previous</span>
                      </span>
                      <span className="docs-pager-title truncate">{prevDoc.title}</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {nextDoc ? (
                    <button
                      type="button"
                      className="docs-pager-btn next"
                      onClick={() => openDoc(nextDoc.id)}
                    >
                      <span className="docs-pager-label">
                        <span>Next</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </span>
                      <span className="docs-pager-title truncate">{nextDoc.title}</span>
                    </button>
                  ) : (
                    <span />
                  )}
                </nav>
              </article>

              {activeDoc.headings.length > 1 && (
                <aside className="docs-toc" aria-label="On this page">
                  <div className="docs-toc-title">On this page</div>
                  <div className="docs-toc-links">
                    {activeDoc.headings.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        className={`docs-toc-link${h.level === 3 ? ' nested' : ''}${
                          activeHeadingId === h.id ? ' active' : ''
                        }`}
                        onClick={() => {
                          const el = document.getElementById(h.id);
                          if (el) {
                            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            setActiveHeadingId(h.id);
                          }
                        }}
                      >
                        {h.text}
                      </button>
                    ))}
                  </div>
                </aside>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DocsView;
