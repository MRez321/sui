/**
 * Centralized Wiki Registry
 *
 * Loads every Markdown document directly from the sibling /wiki directory at
 * build time via Vite glob imports — zero duplication, single source of truth.
 */

export type WikiCategoryId =
  | 'start-here'
  | 'overview'
  | 'getting-started'
  | 'user-guide'
  | 'frontend'
  | 'backend'
  | 'features'
  | 'operations'
  | 'maintainer';

export interface WikiCategoryMeta {
  id: WikiCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  order: number;
}

export interface WikiHeading {
  id: string;
  level: 2 | 3;
  text: string;
}

export interface WikiDoc {
  id: string;
  /** Repo-relative path normalized from wiki root, e.g. "03-user-guide/alerts.md" */
  path: string;
  slug: string;
  categoryId: WikiCategoryId;
  /** Optional domain subgroup (used to organize Backend API endpoints) */
  subgroup?: string;
  title: string;
  audience: string[];
  sources: string[];
  endpoints: string[];
  screens: string[];
  verifiedAtCommit?: string;
  /** Raw markdown file contents (including frontmatter) */
  raw: string;
  /** Markdown body with YAML frontmatter stripped */
  body: string;
  excerpt: string;
  readMinutes: number;
  headings: WikiHeading[];
  /** Lowercase searchable blob */
  searchIndex: string;
  /** Order weight within category */
  sortOrder: number;
}

export interface WikiSearchResult {
  doc: WikiDoc;
  score: number;
  snippet: string;
}

export interface ReadingPath {
  id: string;
  title: string;
  description: string;
  docId: string;
  targetLabel: string;
  audience: string;
}

export const WIKI_CATEGORIES: WikiCategoryMeta[] = [
  {
    id: 'start-here',
    label: 'Start here',
    shortLabel: 'Start here',
    description: 'High-level product summary, reading paths, and how the documentation is organized.',
    order: 0,
  },
  {
    id: 'overview',
    label: 'Architecture & overview',
    shortLabel: 'Overview',
    description: 'Component boundaries, authentication and RBAC model, and relational data model.',
    order: 1,
  },
  {
    id: 'getting-started',
    label: 'Getting started',
    shortLabel: 'Setup',
    description: 'Environment prerequisites, local startup workflow, and deployment guide.',
    order: 2,
  },
  {
    id: 'user-guide',
    label: 'User guide',
    shortLabel: 'User guide',
    description: 'Screen-by-screen console manual covering controls, filters, validation, and edge cases.',
    order: 3,
  },
  {
    id: 'features',
    label: 'End-to-end features',
    shortLabel: 'Features',
    description: 'Complete workflows linking UI actions, API calls, database writes, and sequence diagrams.',
    order: 4,
  },
  {
    id: 'frontend',
    label: 'Frontend guide',
    shortLabel: 'Frontend',
    description: 'React SPA shell layout, view registry, state model, API client, and styling tokens.',
    order: 5,
  },
  {
    id: 'backend',
    label: 'Backend API reference',
    shortLabel: 'Backend API',
    description: 'Every FastAPI router and endpoint with request schemas, responses, errors, and side effects.',
    order: 6,
  },
  {
    id: 'operations',
    label: 'Operations',
    shortLabel: 'Operations',
    description: 'Configuration overrides, health check probes, partition maintenance, and scheduler jobs.',
    order: 7,
  },
  {
    id: 'maintainer',
    label: 'Maintainer reference',
    shortLabel: 'Maintainer',
    description: 'Repository routing map, documentation templates, and coverage ledger.',
    order: 8,
  },
];

export const CATEGORY_BY_ID: Record<WikiCategoryId, WikiCategoryMeta> = WIKI_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<WikiCategoryId, WikiCategoryMeta>
);

export const READING_PATHS: ReadingPath[] = [
  {
    id: 'operator',
    title: 'New operator or analyst',
    description: 'Start with the product map, then walk through daily alert triage and client investigation screens.',
    docId: 'SCREEN-ALERTS',
    targetLabel: 'Open Alerts guide',
    audience: 'User',
  },
  {
    id: 'developer',
    title: 'New developer',
    description: 'Understand FastAPI boundaries, collector engine, scheduler leases, and data flow diagrams.',
    docId: 'OVERVIEW-ARCHITECTURE',
    targetLabel: 'Read architecture',
    audience: 'Developer',
  },
  {
    id: 'workflows',
    title: 'End-to-end workflows',
    description: 'Trace response actions, detection rules, dynamic lists, and scoring revisions with sequence diagrams.',
    docId: 'FEAT-RESPONSE-ACTIONS',
    targetLabel: 'Trace response actions',
    audience: 'User · Developer',
  },
  {
    id: 'operations',
    title: 'Deployment & on-call',
    description: 'Look up environment overrides, readiness probes, partition roll-forward, and background jobs.',
    docId: 'OPERATIONS-CONFIG',
    targetLabel: 'View config reference',
    audience: 'Operator · Developer',
  },
];

/** Map wiki frontmatter `screens` values to actual Threat-Sentinel Console view keys */
export const SCREEN_TO_VIEW: Record<string, { viewKey: string; label: string }> = {
  '/overview': { viewKey: 'overview', label: 'Overview' },
  '/events': { viewKey: 'events', label: 'DNS events' },
  '/clients': { viewKey: 'clients', label: 'Clients' },
  '/alerts': { viewKey: 'alerts', label: 'Alerts' },
  '/incidents': { viewKey: 'incidents', label: 'Incidents' },
  '/domains': { viewKey: 'domains', label: 'Domains' },
  '/threat-intel': { viewKey: 'threat-intel', label: 'Threat intel' },
  '/managed-lists': { viewKey: 'managed-lists', label: 'Managed lists' },
  '/dynamic-lists': { viewKey: 'dynamic-lists', label: 'Dynamic lists' },
  '/rules': { viewKey: 'rules', label: 'Detection rules' },
  '/scoring': { viewKey: 'scoring', label: 'Scoring' },
  '/actions': { viewKey: 'actions', label: 'Response actions' },
  '/whitelist': { viewKey: 'whitelist', label: 'Whitelist' },
  '/settings': { viewKey: 'settings', label: 'Settings' },
  '/users': { viewKey: 'users', label: 'Users' },
};

const BACKEND_SUBGROUP_MAP: Record<string, { label: string; order: number }> = {
  app: { label: 'Core & health', order: 0 },
  events: { label: 'Events', order: 1 },
  clients: { label: 'Clients', order: 2 },
  alerts: { label: 'Alerts', order: 3 },
  incidents: { label: 'Incidents', order: 4 },
  domains: { label: 'Domains', order: 5 },
  threatintel: { label: 'Threat intel', order: 6 },
  managed: { label: 'Managed lists', order: 7 },
  dynamic: { label: 'Dynamic lists', order: 8 },
  rules: { label: 'Detection rules', order: 9 },
  scoring: { label: 'Scoring', order: 10 },
  actions: { label: 'Response actions', order: 11 },
  whitelist: { label: 'Whitelist', order: 12 },
  settings: { label: 'Settings', order: 13 },
  users: { label: 'Users', order: 14 },
};

// Load all markdown files straight from /wiki (bundled cleanly in the lazy Docs chunk)
const RAW_WIKI_FILES = import.meta.glob('../../../wiki/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function unquote(val: string): string {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseInlineArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) return [];
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  const items: string[] = [];
  let current = '';
  let inQuote: '"' | "'" | null = null;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if ((ch === '"' || ch === "'") && inner[i - 1] !== '\\') {
      if (inQuote === ch) inQuote = null;
      else if (!inQuote) inQuote = ch;
      continue;
    }
    if (ch === ',' && !inQuote) {
      if (current.trim()) items.push(unquote(current));
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) items.push(unquote(current));
  return items;
}

interface ParsedFrontmatter {
  meta: Record<string, string | string[]>;
  body: string;
}

function parseFrontmatter(raw: string): ParsedFrontmatter {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { meta: {}, body: normalized };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { meta: {}, body: normalized };
  }
  const yamlBlock = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).replace(/^\n+/, '');
  const meta: Record<string, string | string[]> = {};

  let activeListKey: string | null = null;
  for (const line of yamlBlock.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const listMatch = line.match(/^\s+-\s+(.*)$/);
    if (listMatch && activeListKey) {
      const existing = meta[activeListKey];
      const arr = Array.isArray(existing) ? existing : [];
      arr.push(unquote(listMatch[1]));
      meta[activeListKey] = arr;
      continue;
    }
    activeListKey = null;
    const kvMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!kvMatch) continue;
    const key = kvMatch[1];
    const value = kvMatch[2].trim();
    if (!value) {
      meta[key] = [];
      activeListKey = key;
    } else if (value.startsWith('[') && value.endsWith(']')) {
      meta[key] = parseInlineArray(value);
    } else {
      meta[key] = unquote(value);
    }
  }

  return { meta, body };
}

function classifyPath(relPath: string): {
  categoryId: WikiCategoryId;
  subgroup?: string;
  sortOrder: number;
} {
  if (relPath === 'README.md') {
    return { categoryId: 'start-here', sortOrder: 0 };
  }
  if (relPath.startsWith('01-overview/')) {
    return { categoryId: 'overview', sortOrder: 10 };
  }
  if (relPath.startsWith('02-getting-started/')) {
    return { categoryId: 'getting-started', sortOrder: 10 };
  }
  if (relPath.startsWith('03-user-guide/')) {
    return { categoryId: 'user-guide', sortOrder: 10 };
  }
  if (relPath.startsWith('04-frontend/')) {
    return { categoryId: 'frontend', sortOrder: 10 };
  }
  if (relPath.startsWith('05-backend/')) {
    const file = relPath.replace('05-backend/', '').replace(/\.md$/, '');
    const prefix = file.split('-')[0];
    const info = BACKEND_SUBGROUP_MAP[prefix] || { label: 'Other endpoints', order: 99 };
    return { categoryId: 'backend', subgroup: info.label, sortOrder: info.order };
  }
  if (relPath.startsWith('06-features/')) {
    return { categoryId: 'features', sortOrder: 10 };
  }
  if (relPath.startsWith('07-operations/')) {
    return { categoryId: 'operations', sortOrder: 10 };
  }
  if (relPath === 'AGENT_MAP.md') {
    return { categoryId: 'maintainer', sortOrder: 1 };
  }
  if (relPath === '_index/TEMPLATES.md') {
    return { categoryId: 'maintainer', sortOrder: 2 };
  }
  return { categoryId: 'maintainer', sortOrder: 3 };
}

function extractFirstHeading(body: string, fallback: string): string {
  const match = body.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function extractHeadings(body: string): WikiHeading[] {
  const headings: WikiHeading[] = [];
  const usedIds = new Map<string, number>();
  let inCodeFence = false;

  for (const line of body.split('\n')) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    const match = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const rawText = match[2]
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();
    if (!rawText) continue;
    const base = slugifyHeading(rawText) || `section-${headings.length + 1}`;
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;
    headings.push({ id, level, text: rawText });
  }
  return headings;
}

function stripMarkdownSyntax(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~>#|]/g, ' ')
    .replace(/[─]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractExcerpt(body: string): string {
  const lines = body.split('\n');
  let inFence = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence || !trimmed) continue;
    if (trimmed.startsWith('#')) continue;
    if (trimmed.startsWith('|')) continue;
    if (trimmed.startsWith('---') || /^─+$/.test(trimmed)) continue;
    if (trimmed.startsWith('Source:')) continue;
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) continue;
    const clean = stripMarkdownSyntax(trimmed);
    if (clean.length > 24) {
      return clean.length > 155 ? `${clean.slice(0, 152).trimEnd()}…` : clean;
    }
  }
  return 'Technical reference documentation.';
}

function estimateReadMinutes(body: string): number {
  const words = stripMarkdownSyntax(body).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 210));
}

function normalizeRelativeFileKey(globKey: string): string {
  const marker = '/wiki/';
  const idx = globKey.indexOf(marker);
  if (idx !== -1) return globKey.slice(idx + marker.length);
  return globKey.replace(/^(\.\.\/)+wiki\//, '');
}

function buildDocs(): WikiDoc[] {
  const docs: WikiDoc[] = [];

  for (const [globKey, raw] of Object.entries(RAW_WIKI_FILES)) {
    const relPath = normalizeRelativeFileKey(globKey);
    const { meta, body } = parseFrontmatter(raw);
    const { categoryId, subgroup, sortOrder } = classifyPath(relPath);

    const fileBase = relPath.split('/').pop()?.replace(/\.md$/, '') || relPath;
    const fallbackTitle = fileBase
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const title =
      (typeof meta.title === 'string' && meta.title.trim()) ||
      extractFirstHeading(body, fallbackTitle);

    const id =
      (typeof meta.id === 'string' && meta.id.trim()) ||
      `DOC-${relPath.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toUpperCase()}`;

    const audience = Array.isArray(meta.audience)
      ? meta.audience
      : typeof meta.audience === 'string' && meta.audience
        ? [meta.audience]
        : categoryId === 'maintainer'
          ? ['developer']
          : categoryId === 'start-here'
            ? ['user', 'developer', 'operator']
            : [];

    const sources = Array.isArray(meta.sources) ? meta.sources : [];
    const endpoints = Array.isArray(meta.endpoints) ? meta.endpoints : [];
    const screens = Array.isArray(meta.screens) ? meta.screens : [];
    const verifiedAtCommit =
      typeof meta.verified_at_commit === 'string' ? meta.verified_at_commit : undefined;

    const categoryMeta = CATEGORY_BY_ID[categoryId];
    const searchIndex = [
      title,
      id,
      relPath,
      categoryMeta.label,
      subgroup || '',
      audience.join(' '),
      endpoints.join(' '),
      screens.join(' '),
      sources.join(' '),
      stripMarkdownSyntax(body),
    ]
      .join(' ')
      .toLowerCase();

    docs.push({
      id,
      path: relPath,
      slug: relPath.replace(/\.md$/, ''),
      categoryId,
      subgroup,
      title,
      audience,
      sources,
      endpoints,
      screens,
      verifiedAtCommit,
      raw,
      body,
      excerpt: extractExcerpt(body),
      readMinutes: estimateReadMinutes(body),
      headings: extractHeadings(body),
      searchIndex,
      sortOrder,
    });
  }

  return docs.sort((a, b) => {
    const catDiff = CATEGORY_BY_ID[a.categoryId].order - CATEGORY_BY_ID[b.categoryId].order;
    if (catDiff !== 0) return catDiff;
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.title.localeCompare(b.title);
  });
}

export const ALL_WIKI_DOCS: WikiDoc[] = buildDocs();

export const DOC_BY_ID: Record<string, WikiDoc> = ALL_WIKI_DOCS.reduce(
  (acc, doc) => {
    acc[doc.id] = doc;
    return acc;
  },
  {} as Record<string, WikiDoc>
);

export const DOC_BY_PATH: Record<string, WikiDoc> = ALL_WIKI_DOCS.reduce(
  (acc, doc) => {
    acc[doc.path] = doc;
    return acc;
  },
  {} as Record<string, WikiDoc>
);

export const LATEST_COMMIT: string | undefined = ALL_WIKI_DOCS.find(
  (d) => d.verifiedAtCommit
)?.verifiedAtCommit;

export function getDocsByCategory(categoryId: WikiCategoryId): WikiDoc[] {
  return ALL_WIKI_DOCS.filter((doc) => doc.categoryId === categoryId);
}

/** Resolve a relative markdown link (e.g. "../06-features/alert-triage.md#data-flow") */
export function resolveRelativeDocLink(
  fromDocPath: string,
  href: string
): { doc: WikiDoc; anchor?: string } | null {
  if (!href || /^(https?:|mailto:|#)/i.test(href)) return null;
  const [rawTarget, anchor] = href.split('#');
  const cleanedTarget = rawTarget.trim();
  if (!cleanedTarget) return null;

  const baseParts = fromDocPath.split('/').slice(0, -1);
  const targetParts = cleanedTarget.split('/');
  const resolved: string[] = [...baseParts];

  for (const part of targetParts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      resolved.pop();
    } else {
      resolved.push(part);
    }
  }

  const candidatePath = resolved.join('/');
  const direct = DOC_BY_PATH[candidatePath] || DOC_BY_PATH[`${candidatePath}.md`];
  if (direct) return { doc: direct, anchor: anchor || undefined };

  // Fallback for wiki-root-relative links written in prose (e.g. "05-backend/alerts-get.md")
  const rootMatch = DOC_BY_PATH[cleanedTarget] || DOC_BY_PATH[`${cleanedTarget}.md`];
  if (rootMatch) return { doc: rootMatch, anchor: anchor || undefined };

  return null;
}

function buildSearchSnippet(doc: WikiDoc, query: string): string {
  const plain = stripMarkdownSyntax(doc.body);
  const idx = plain.toLowerCase().indexOf(query);
  if (idx === -1) return doc.excerpt;
  const start = Math.max(0, idx - 46);
  const end = Math.min(plain.length, idx + query.length + 105);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < plain.length ? '…' : '';
  return `${prefix}${plain.slice(start, end).trim()}${suffix}`;
}

export function searchWikiDocs(
  docs: WikiDoc[],
  rawQuery: string,
  audienceFilter: string
): WikiSearchResult[] {
  const filtered =
    audienceFilter === 'all'
      ? docs
      : docs.filter((d) => d.audience.includes(audienceFilter));

  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return filtered.map((doc) => ({ doc, score: 0, snippet: doc.excerpt }));
  }

  const terms = query.split(/\s+/).filter(Boolean);
  const results: WikiSearchResult[] = [];

  for (const doc of filtered) {
    if (!terms.every((t) => doc.searchIndex.includes(t))) continue;

    let score = 0;
    const titleLower = doc.title.toLowerCase();
    const idLower = doc.id.toLowerCase();
    const endpointsLower = doc.endpoints.join(' ').toLowerCase();

    if (titleLower === query) score += 100;
    else if (titleLower.includes(query)) score += 60;
    for (const term of terms) {
      if (titleLower.includes(term)) score += 20;
      if (endpointsLower.includes(term)) score += 14;
      if (idLower.includes(term)) score += 10;
      if (doc.path.toLowerCase().includes(term)) score += 8;
    }
    score += 2;

    results.push({
      doc,
      score,
      snippet: buildSearchSnippet(doc, terms[0]),
    });
  }

  return results.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
}
