import { useState, useMemo, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { BackButton } from '../BackButton';
import { YamlPublication, loadAllYamlPublications } from '../../utils/publicationLoader';
import { useRouter } from '../Router';
import { loadAllAuthors, AuthorData } from '../../utils/authorLoader';
import { useLanguage } from '../LanguageContext';

const translations = {
  en: {
    pageTitle: 'Publications',
    searchPlaceholder: 'Search by title, author, or venue...',
    all: 'All',
    journal: 'Journal',
    conference: 'Conference',
    preprint: 'Preprint',
    allYears: 'All years',
    noPubs: 'No matching publications.',
    reset: 'Reset filters',
    featured: 'Selected',
    showAbstract: 'Abstract',
    hideAbstract: 'Hide abstract',
    paper: 'Paper',
    doi: 'DOI',
  },
  zh: {
    pageTitle: '发表论文',
    searchPlaceholder: '按标题、作者或期刊会议检索...',
    all: '全部',
    journal: '期刊',
    conference: '会议',
    preprint: '预印本',
    allYears: '全部年份',
    noPubs: '未找到匹配的论文。',
    reset: '重置筛选',
    featured: '代表作',
    showAbstract: '摘要',
    hideAbstract: '收起摘要',
    paper: '论文',
    doi: 'DOI',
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

  return (
    <article className="py-5 first:pt-4 space-y-1.5">
      <h3 className="text-[16px] font-medium text-[color:var(--foreground)] leading-snug">
        {pub.url ? (
          <a
            href={pub.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[color:var(--accent-academic)] hover:underline decoration-[var(--border-strong)] underline-offset-4 transition-colors"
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
                  className="text-[color:var(--foreground-soft)] hover:text-[color:var(--accent-academic)] transition-colors cursor-pointer"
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

      {/* Venue & Quiet Inline Links */}
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[13.5px]">
        <span className="font-serif-academic italic theme-soft">
          {pub.venue}
          {pub.highlighted && (
            <span className="not-italic font-sans text-[12px] text-[color:var(--accent-academic)] ml-2">
              · {t.featured}
            </span>
          )}
        </span>

        {(pub.url || pub.doi || pub.abstract) && (
          <div className="flex items-center gap-3 text-[12.5px] theme-muted">
            {pub.url && (
              <a
                href={pub.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[color:var(--accent-academic)] transition-colors"
              >
                {t.paper}
              </a>
            )}
            {pub.doi && (
              <a
                href={`https://doi.org/${pub.doi.replace('https://doi.org/', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[color:var(--accent-academic)] transition-colors"
              >
                {t.doi}
              </a>
            )}
            {pub.abstract && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="hover:text-[color:var(--foreground)] transition-colors"
              >
                {expanded ? t.hideAbstract : t.showAbstract}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Expandable Abstract */}
      {expanded && pub.abstract && (
        <div className="mt-3 pt-2 pl-4 border-l border-[color:var(--border-strong)]">
          <p className="text-[13.5px] leading-[1.75] theme-soft">{pub.abstract}</p>
        </div>
      )}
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
    () => Array.from(new Set(publications.map((p) => p.year))).sort((a, b) => b - a),
    [publications]
  );

  const availableTypes = useMemo(() => {
    const base: FilterType[] = ['All', 'Journal', 'Conference'];
    if (publications.some((p) => p.type === 'Preprint')) {
      base.push('Preprint');
    }
    return base;
  }, [publications]);

  const stats = useMemo(
    () => ({
      total: publications.length,
      journal: publications.filter((p) => p.type === 'Journal').length,
      conference: publications.filter((p) => p.type === 'Conference').length,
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
    <div className="theme-page min-h-screen pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <BackButton onClick={() => navigateTo('home')} className="md:hidden" />

        {/* Serene Editorial Header */}
        <header className="pb-8 mb-8 border-b theme-divider">
          <h1 className="font-serif-academic text-3xl sm:text-[42px] font-normal tracking-[-0.02em] text-[color:var(--foreground)] mb-3">
            {t.pageTitle}
          </h1>
          {!loading && (
            <p className="text-[14.5px] theme-muted tabular-nums">
              {langKey === 'zh'
                ? `共收录 ${stats.total} 篇学术论文，其中期刊论文 ${stats.journal} 篇、会议论文 ${stats.conference} 篇。`
                : `${stats.total} publications — ${stats.journal} journal articles and ${stats.conference} conference papers.`}
            </p>
          )}
        </header>

        {loading ? (
          <p className="text-sm theme-muted py-12">
            {language === 'zh' ? '正在加载...' : 'Loading...'}
          </p>
        ) : (
          <>
            {/* Whisper-Quiet Filter Bar */}
            <div className="mb-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b theme-divider">
              {/* Underline Search */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 theme-muted" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-1.5 pl-6 pr-6 bg-transparent text-[14px] text-[color:var(--foreground)] placeholder:text-[color:var(--muted-foreground)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-0 top-1/2 -translate-y-1/2 theme-muted hover:text-[color:var(--foreground)]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Plain Text Type Tabs & Year Select */}
              <div className="flex items-center gap-5 text-[13.5px]">
                <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
                  {availableTypes.map((type) => {
                    const active = activeFilter === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setActiveFilter(type)}
                        className={`whitespace-nowrap transition-colors ${
                          active
                            ? 'text-[color:var(--foreground)] font-medium underline decoration-[var(--accent-academic)] decoration-[1.5px] underline-offset-[5px]'
                            : 'theme-muted hover:text-[color:var(--foreground)]'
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

                <select
                  value={yearFilter === null ? '' : yearFilter.toString()}
                  onChange={(e) =>
                    setYearFilter(e.target.value === '' ? null : parseInt(e.target.value, 10))
                  }
                  className="bg-transparent text-[13.5px] theme-muted hover:text-[color:var(--foreground)] focus:outline-none cursor-pointer tabular-nums"
                >
                  <option value="" className="bg-[var(--background)]">
                    {t.allYears}
                  </option>
                  {years.map((y) => (
                    <option key={y} value={y} className="bg-[var(--background)]">
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bibliography List */}
            {groupedByYear.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <p className="text-[15px] theme-muted">{t.noPubs}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('All');
                    setYearFilter(null);
                  }}
                  className="text-[13.5px] text-[color:var(--accent-academic)] underline underline-offset-4"
                >
                  {t.reset}
                </button>
              </div>
            ) : (
              <div className="space-y-14">
                {groupedByYear.map(({ year, pubs }) => (
                  <section key={year}>
                    <div className="flex items-baseline justify-between pb-2.5 border-b theme-divider">
                      <h2 className="font-serif-academic text-2xl font-normal text-[color:var(--foreground)] tabular-nums">
                        {year}
                      </h2>
                      <span className="text-xs theme-muted tabular-nums">
                        {pubs.length}{' '}
                        {langKey === 'en' ? (pubs.length === 1 ? 'paper' : 'papers') : '篇'}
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
