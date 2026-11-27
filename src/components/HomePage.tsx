import { Hero } from './Hero';
import { useLanguage } from './LanguageContext';
import { useRouter } from './Router';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { useEffect, useState } from 'react';
import { getAssetUrl } from '../utils/paths';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { loadResearchAreas, ResearchArea } from '../utils/researchLoader';
import { loadAllYamlPublications, YamlPublication } from '../utils/publicationLoader';
import { ArrowUpRight } from 'lucide-react';

export function HomePage() {
  const { t, language } = useLanguage();
  const { navigateTo } = useRouter();
  const [mdContent, setMdContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [researchAreas, setResearchAreas] = useState<ResearchArea[]>([]);
  const [recentPubs, setRecentPubs] = useState<YamlPublication[]>([]);

  useEffect(() => {
    let isCancelled = false;

    const loadContent = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = getAssetUrl(`docs/${language === 'zh' ? 'home_zh.md' : 'home_en.md'}`);
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Failed to load content: ${response.status}`);
        }
        const text = await response.text();
        if (!isCancelled) {
          setMdContent(text);
        }
      } catch (err) {
        if (!isCancelled) {
          setError('Failed to load home content.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    loadContent();
    return () => {
      isCancelled = true;
    };
  }, [language]);

  useEffect(() => {
    let isCancelled = false;
    Promise.all([
      loadResearchAreas().catch(() => []),
      loadAllYamlPublications().catch(() => []),
    ]).then(([areas, pubs]) => {
      if (isCancelled) return;
      setResearchAreas(areas);
      const sorted = [...pubs].sort((a, b) => b.year - a.year);
      setRecentPubs(sorted.slice(0, 5));
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  const labFacts =
    language === 'zh'
      ? [
          { label: '成立年份', value: '2020' },
          { label: '实验室主任', value: '张宏 讲席教授' },
          { label: '所属院系', value: '电子与电气工程系' },
          { label: '所在地', value: '中国 · 深圳' },
        ]
      : [
          { label: 'Founded', value: '2020' },
          { label: 'Director', value: 'Prof. Hong Zhang' },
          { label: 'Department', value: 'EEE, SUSTech' },
          { label: 'Location', value: 'Shenzhen, China' },
        ];

  return (
    <div className="theme-page">
      <Hero />

      {/* 01 / Overview Section */}
      <section id="intro" data-testid="home-intro" className="border-b theme-divider py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Left Index & Facts Column */}
            <aside className="lg:col-span-4 space-y-6">
              <div>
                <p className="academic-kicker mb-2">01 / {language === 'zh' ? '实验室概况' : 'Overview'}</p>
                <h2 className="font-serif-academic text-2xl font-normal text-[color:var(--foreground)]">
                  {language === 'zh' ? '关于我们' : 'About the Lab'}
                </h2>
              </div>

              <dl className="border-t theme-divider divide-y divide-[var(--border)] text-sm">
                {labFacts.map((fact) => (
                  <div key={fact.label} className="py-2.5 flex justify-between gap-4">
                    <dt className="theme-muted font-mono-academic text-[11.5px] uppercase tracking-wider">
                      {fact.label}
                    </dt>
                    <dd className="text-[color:var(--foreground)] text-right font-normal">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>

            {/* Right Prose Column */}
            <div className="lg:col-span-8 markdown-custom-wrapper">
              <div className="markdown-body">
                {loading && <p className="theme-muted text-sm">{t('loading') || 'Loading...'}</p>}
                {error && <p className="text-red-500 text-sm">{error}</p>}
                {!loading && !error && (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                    components={{
                      h1: ({ children }) => <h2>{children}</h2>,
                      h2: ({ children }) => <h3>{children}</h3>,
                      img: ({ src, alt, ...props }) => {
                        let absoluteSrc = src;
                        if (src && !src.startsWith('http') && !src.startsWith('/')) {
                          absoluteSrc = getAssetUrl(`docs/${src}`);
                        }
                        return <ImageWithFallback src={absoluteSrc} alt={alt} {...props} />;
                      },
                    }}
                  >
                    {mdContent}
                  </ReactMarkdown>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / Research Areas Directory */}
      {researchAreas.length > 0 && (
        <section className="border-b theme-divider py-14 sm:py-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="academic-kicker mb-2">02 / {language === 'zh' ? '研究方向' : 'Research'}</p>
                <h2 className="font-serif-academic text-2xl sm:text-3xl font-normal text-[color:var(--foreground)]">
                  {language === 'zh' ? '核心研究领域' : 'Research Areas'}
                </h2>
              </div>
              <button
                onClick={() => navigateTo('research')}
                className="text-xs font-mono-academic uppercase tracking-wider theme-muted hover:text-[color:var(--accent-academic)] transition-colors inline-flex items-center gap-1"
              >
                <span>{language === 'zh' ? '查看全部' : 'View all'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l theme-divider">
              {researchAreas.map((area, index) => (
                <button
                  key={area.meta.title}
                  onClick={() => navigateTo('research', { areaIndex: index })}
                  className="group text-left p-6 sm:p-7 border-r border-b theme-divider hover:bg-[var(--background-subtle)] transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono-academic text-[11px] theme-muted">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <ArrowUpRight className="w-4 h-4 theme-muted opacity-50 group-hover:opacity-100 group-hover:text-[color:var(--accent-academic)] transition-all" />
                    </div>
                    <h3 className="font-serif-academic text-xl font-normal text-[color:var(--foreground)] group-hover:text-[color:var(--accent-academic)] transition-colors mb-2">
                      {language === 'zh' ? area.meta.title_zh : area.meta.title}
                    </h3>
                    {area.keywords.length > 0 && (
                      <p className="text-xs theme-muted leading-relaxed">
                        {area.keywords
                          .slice(0, 4)
                          .map((kw) => (language === 'zh' ? kw.zh : kw.en))
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 03 / Recent Publications */}
      {recentPubs.length > 0 && (
        <section className="py-14 sm:py-20">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="academic-kicker mb-2">03 / {language === 'zh' ? '最新成果' : 'Selected Output'}</p>
                <h2 className="font-serif-academic text-2xl sm:text-3xl font-normal text-[color:var(--foreground)]">
                  {language === 'zh' ? '近期发表论文' : 'Recent Publications'}
                </h2>
              </div>
              <button
                onClick={() => navigateTo('publications')}
                className="text-xs font-mono-academic uppercase tracking-wider theme-muted hover:text-[color:var(--accent-academic)] transition-colors inline-flex items-center gap-1"
              >
                <span>{language === 'zh' ? '全部论文' : 'All publications'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="border-t theme-divider divide-y divide-[var(--border)]">
              {recentPubs.map((pub) => (
                <article key={pub.id} className="py-5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
                  <div className="sm:w-20 flex-shrink-0 flex items-center gap-2">
                    <span className="font-mono-academic text-xs theme-muted tabular-nums">
                      {pub.year}
                    </span>
                    <span className="font-mono-academic text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--background-subtle)] theme-muted">
                      {pub.type === 'Journal' ? 'JRNL' : pub.type === 'Conference' ? 'CONF' : 'PREP'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="text-[15.5px] font-medium text-[color:var(--foreground)] leading-snug">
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
                    <p className="text-[13.5px] theme-muted leading-relaxed">
                      {pub.authors.join(', ')}
                    </p>
                    <p className="text-[13px] italic font-serif-academic theme-soft">
                      {pub.venue}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
