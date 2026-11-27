import { useState, useMemo, useEffect } from 'react';
import { Search, ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { BackButton } from '../BackButton';
import { YamlPublication, loadAllYamlPublications } from '../../utils/publicationLoader';
import { useRouter } from '../Router';
import { loadAllAuthors, AuthorData } from '../../utils/authorLoader';
import { useLanguage } from '../LanguageContext';

const translations = {
  en: {
    headerTitle: 'Academic Output · RCV Lab',
    pageTitle: 'Publications',
    totalPubs: 'Total',
    journalPapers: 'Journal',
    conferencePapers: 'Conference',
    recent: '2024+',
    searchPlaceholder: 'Filter by title, author, venue, or keyword...',
    all: 'All',
    journal: 'Journal',
    conference: 'Conference',
    preprint: 'Preprint',
    allYears: 'All Years',
    noPubs: 'No matching publications',
    tryAdjusting: 'Try adjusting your search query or filters.',
    reset: 'Reset filters',
    featured: 'Selected',
    showAbstract: 'Abstract',
    hideAbstract: 'Hide Abstract',
    paper: 'Paper',
    doi: 'DOI',
    papersUnit: 'papers',
  },
  zh: {
    headerTitle: '学术成果 · RCV LAB',
    pageTitle: '发表论文',
    totalPubs: '总计',
    journalPapers: '期刊',
    conferencePapers: '会议',
    recent: '2024+',
    searchPlaceholder: '按标题、作者、期刊/会议或关键词检索...',
    all: '全部',
    journal: '期刊',
    conference: '会议',
    preprint: '预印本',
    allYears: '全部年份',
    noPubs: '未找到匹配的论文',
    tryAdjusting: '请尝试调整检索词或筛选条件。',
    reset: '重置筛选',
    featured: '代表作',
    showAbstract: '摘要',
    hideAbstract: '收起摘要',
    paper: '论文',
    doi: 'DOI',
    papersUnit: '篇',
  },
};

type FilterType = 'All' | 'Journal' | 'Conference' | 'Preprint';

function PublicationRow({
  pub,
  t,
  authors,
}: {
  pub: YamlPublication;
  t: typeof translations.en;
  authors: AuthorData[];
}) {
  const [expanded, setExpanded] = useState(false);
  const { navigateTo } = useRouter();

  const findAuthorMatch = (authorName: string): AuthorData | undefined => {
    const normalizedQuery = authorName.toLowerCase().replace(/[^a-z0-9]/g, '');
    return authors.find((a: AuthorData) => {
      const nameMatch = a.name.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedQuery;
      const nameEnMatch = a.nameEn.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedQuery;
      const parts = authorName.toLowerCase().split(/[ -]/);
      const crossMatch =
        parts.length >= 2 &&
        a.nameEn.toLowerCase().includes(parts[0]) &&
        a.nameEn.toLowerCase().includes(parts[parts.length - 1]);
      return nameMatch || nameEnMatch || crossMatch;
    });
  };

  const handleAuthorClick = (authorName: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const matched = findAuthorMatch(authorName);
    if (matched) {
      navigateTo('member-profile', matched);
    }
  };

  const typeBadge =
    pub.type === 'Journal' ? 'JRNL' : pub.type === 'Conference' ? 'CONF' : 'PREP';

  return (
    <article className="py-6 first:pt-4">
      <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6">
        {/* Left Metadata Rail */}
        <div className="sm:w-24 flex-shrink-0 flex sm:flex-col items-center sm:items-start gap-2 pt-0.5">
          <span className="font-mono-academic text-[10.5px] tracking-wider uppercase px-2 py-0.5 rounded-sm bg-[var(--background-subtle)] border theme-divider theme-soft">
            {typeBadge}
          </span>
          {pub.highlighted && (
            <span className="font-mono-academic text-[10px] tracking-wider uppercase text-[color:var(--accent-academic)]">
              ★ {t.featured}
            </span>
          )}
        </div>

        {/* Main Bibliographic Entry */}
        <div className="flex-1 min-w-0 space-y-2">
          <h3 className="text-[16.5px] sm:text-[17.5px] font-medium text-[color:var(--foreground)] leading-snug">
            {pub.url ? (
              <a
                href={pub.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[color:var(--accent-academic)] transition-colors"
              >
                {pub.title}
              </a>
            ) : (
              pub.title
            )}
          </h3>

          {/* Authors */}
          <p className="text-[14px] theme-muted leading-relaxed">
            {pub.authors.map((author, i) => {
              const matched = findAuthorMatch(author);
              return (
                <span key={i}>
                  {i > 0 && ', '}
                  {matched ? (
                    <button
                      type="button"
                      onClick={(e) => handleAuthorClick(author, e)}
                      className="text-[color:var(--foreground-soft)] hover:text-[color:var(--accent-academic)] underline decoration-[var(--border-strong)] underline-offset-3 transition-colors"
                    >
                      {author}
                    </button>
                  ) : (
                    <span>{author}</span>
                  )}
                </span>
              );
            })}
          </p>

          {/* Venue */}
          <p className="text-[14px] font-serif-academic italic theme-soft">
            {pub.venue}
          </p>

          {/* Keywords (subtle inline) */}
          {pub.keywords && pub.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {pub.keywords.map((kw) => (
                <span
                  key={kw}
                  className="font-mono-academic text-[10.5px] px-1.5 py-0.5 rounded-sm bg-[var(--background-subtle)] theme-muted"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}

          {/* Action Links */}
          {(pub.url || pub.doi || pub.abstract) && (
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-mono-academic uppercase tracking-wider">
              {pub.url && (
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 theme-soft hover:text-[color:var(--accent-academic)] transition-colors"
                >
                  <span>{t.paper}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {pub.doi && (
                <a
                  href={`https://doi.org/${pub.doi.replace('https://doi.org/', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 theme-soft hover:text-[color:var(--accent-academic)] transition-colors"
                >
                  <span>{t.doi}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {pub.abstract && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 theme-muted hover:text-[color:var(--foreground)] transition-colors"
                >
                  <span>{expanded ? t.hideAbstract : t.showAbstract}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              )}
            </div>
          )}

          {/* Expandable Abstract */}
          {expanded && pub.abstract && (
            <div className="mt-3 pt-3 pl-4 border-l-2 border-[color:var(--border-strong)]">
              <p className="text-[13.5px] leading-relaxed theme-soft">{pub.abstract}</p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function PublicationsPage() {
  const { navigateTo } = useRouter();
  const { language } = useLanguage();
  const langKey = language === 'en' ? 'en' : 'zh';
  const t = translations[langKey];

  const [publications, setPublications] = useState<YamlPublication[]>([]);
  const [authors, setAuthors] = useState<AuthorData[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');
  const [yearFilter, setYearFilter] = useState<number | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [pubs, auths] = await Promise.all([
          loadAllYamlPublications(),
          loadAllAuthors(),
        ]);
        setPublications(pubs);
        setAuthors(auths);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const years = useMemo(
    () =>
      Array.from(new Set(publications.map((p) => p.year))).sort((a, b) => b - a),
    [publications]
  );

  const stats = useMemo(
    () => ({
      total: publications.length,
      journal: publications.filter((p) => p.type === 'Journal').length,
      conference: publications.filter((p) => p.type === 'Conference').length,
      recent: publications.filter((p) => p.year >= 2024).length,
    }),
    [publications]
  );

  const filteredPubs = useMemo(() => {
    return publications.filter((pub) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        query === '' ||
        pub.title.toLowerCase().includes(query) ||
        pub.authors.some((a) => a.toLowerCase().includes(query)) ||
        pub.venue.toLowerCase().includes(query) ||
        (pub.keywords && pub.keywords.some((k) => k.toLowerCase().includes(query)));

      const matchesType = activeFilter === 'All' || pub.type === activeFilter;
      const matchesYear = yearFilter === null || pub.year === yearFilter;

      return matchesSearch && matchesType && matchesYear;
    });
  }, [searchQuery, activeFilter, yearFilter, publications]);

  const groupedByYear = useMemo(() => {
    const groups: Record<number, YamlPublication[]> = {};
    filteredPubs.forEach((pub) => {
      if (!groups[pub.year]) groups[pub.year] = [];
      groups[pub.year].push(pub);
    });
    return Object.entries(groups)
      .sort(([a], [b]) => Number(b) - Number(a))
      .map(([year, pubs]) => ({ year: Number(year), pubs }));
  }, [filteredPubs]);

  return (
    <div className="theme-page min-h-screen pt-28 pb-24">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <BackButton onClick={() => navigateTo('home')} className="md:hidden" />

        {/* Editorial Page Header + Inline Stats */}
        <header className="pb-10 mb-10 border-b theme-divider">
          <p className="academic-kicker mb-3">{t.headerTitle}</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h1 className="font-serif-academic text-3xl sm:text-5xl font-normal tracking-tight text-[color:var(--foreground)]">
              {t.pageTitle}
            </h1>

            {!loading && (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono-academic">
                <div className="flex items-baseline gap-2">
                  <span className="text-lg text-[color:var(--foreground)] tabular-nums">
                    {stats.total}
                  </span>
                  <span className="theme-muted uppercase tracking-wider">{t.totalPubs}</span>
                </div>
                <span className="h-3.5 w-px bg-[var(--border)]" />
                <div className="flex items-baseline gap-2">
                  <span className="text-lg text-[color:var(--foreground)] tabular-nums">
                    {stats.journal}
                  </span>
                  <span className="theme-muted uppercase tracking-wider">{t.journalPapers}</span>
                </div>
                <span className="h-3.5 w-px bg-[var(--border)]" />
                <div className="flex items-baseline gap-2">
                  <span className="text-lg text-[color:var(--foreground)] tabular-nums">
                    {stats.conference}
                  </span>
                  <span className="theme-muted uppercase tracking-wider">
                    {t.conferencePapers}
                  </span>
                </div>
                <span className="h-3.5 w-px bg-[var(--border)]" />
                <div className="flex items-baseline gap-2">
                  <span className="text-lg text-[color:var(--foreground)] tabular-nums">
                    {stats.recent}
                  </span>
                  <span className="theme-muted uppercase tracking-wider">{t.recent}</span>
                </div>
              </div>
            )}
          </div>
        </header>

        {loading ? (
          <p className="font-mono-academic text-xs uppercase tracking-wider theme-muted py-12">
            {language === 'zh' ? '正在加载论文列表...' : 'Loading publications...'}
          </p>
        ) : (
          <>
            {/* Search & Filter Bar */}
            <div className="sticky top-16 z-30 bg-[var(--background)] py-3 mb-10 border-b theme-divider">
              <div className="flex flex-col md:flex-row md:items-center gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 theme-muted" />
                  <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-9 pl-9 pr-8 bg-[var(--background-subtle)] border theme-divider rounded-sm text-sm text-[color:var(--foreground)] placeholder:text-[color:var(--muted-foreground)] focus:outline-none focus:border-[color:var(--border-strong)] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 theme-muted hover:text-[color:var(--foreground)]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Type Tabs & Year Select */}
                <div className="flex items-center justify-between md:justify-end gap-2">
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {(['All', 'Journal', 'Conference', 'Preprint'] as const).map((type) => {
                      const active = activeFilter === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setActiveFilter(type)}
                          className={`px-2.5 py-1.5 rounded-sm text-xs font-mono-academic uppercase tracking-wider whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-[var(--foreground)] text-[color:var(--background)]'
                              : 'theme-muted hover:text-[color:var(--foreground)] hover:bg-[var(--overlay)]'
                          }`}
                        >
                          {type === 'All'
                            ? t.all
                            : type === 'Journal'
                              ? t.journal
                              : type === 'Conference'
                                ? t.conference
                                : t.preprint}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative flex-shrink-0">
                    <select
                      value={yearFilter === null ? '' : yearFilter.toString()}
                      onChange={(e) =>
                        setYearFilter(e.target.value === '' ? null : parseInt(e.target.value, 10))
                      }
                      className="appearance-none h-8 pl-2.5 pr-7 bg-[var(--background-subtle)] border theme-divider rounded-sm text-xs font-mono-academic theme-soft hover:text-[color:var(--foreground)] focus:outline-none cursor-pointer"
                    >
                      <option value="">{t.allYears}</option>
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 theme-muted pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Bibliography List */}
            {groupedByYear.length === 0 ? (
              <div className="py-20 text-center border theme-divider rounded-sm">
                <p className="font-serif-academic text-xl text-[color:var(--foreground)] mb-2">
                  {t.noPubs}
                </p>
                <p className="text-sm theme-muted mb-6">{t.tryAdjusting}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('All');
                    setYearFilter(null);
                  }}
                  className="font-mono-academic text-xs uppercase tracking-wider px-4 py-2 bg-[var(--foreground)] text-[color:var(--background)] rounded-sm hover:opacity-90 transition-opacity"
                >
                  {t.reset}
                </button>
              </div>
            ) : (
              <div className="space-y-14">
                {groupedByYear.map(({ year, pubs }) => (
                  <section key={year}>
                    <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[color:var(--border-strong)]">
                      <h2 className="font-serif-academic text-2xl sm:text-3xl font-normal text-[color:var(--foreground)] tabular-nums">
                        {year}
                      </h2>
                      <span className="font-mono-academic text-xs theme-muted tabular-nums">
                        {pubs.length}{' '}
                        {langKey === 'en'
                          ? pubs.length === 1
                            ? 'paper'
                            : 'papers'
                          : t.papersUnit}
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border)]">
                      {pubs.map((pub) => (
                        <PublicationRow key={pub.id} pub={pub} t={t} authors={authors} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
