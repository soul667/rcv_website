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
        // Strip redundant leading welcome heading and trailing research list (shown interactively right below)
        const cleaned = text
          .replace(/^#\s+(Welcome to RCV Lab|欢迎来到\s*RCV\s*实验室)\s*\n+/i, '')
          .replace(/\n#\s+(Current Research Projects|当前研究项目)[\s\S]*$/i, '')
          .trim();
        if (!isCancelled) {
          setMdContent(cleaned);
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

  return (
    <div className="theme-page">
      <Hero />

      {/* About */}
      <section id="intro" data-testid="home-intro" className="pb-20 sm:pb-24">
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
          <div className="border-t theme-divider pt-12 sm:pt-14 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-3">
              <h2 className="font-serif-academic text-xl font-normal text-[color:var(--foreground)]">
                {language === 'zh' ? '实验室简介' : 'About'}
              </h2>
              <div className="mt-4 space-y-1.5 text-[13px] theme-muted">
                <p>{language === 'zh' ? '主任：张宏 讲席教授' : 'Director: Prof. Hong Zhang'}</p>
                <p>{language === 'zh' ? '创立于 2020 年' : 'Founded in 2020'}</p>
                <p>{language === 'zh' ? '中国 · 深圳' : 'Shenzhen, China'}</p>
              </div>
            </div>

            <div className="md:col-span-9 markdown-custom-wrapper">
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

      {/* Research Areas — serene hairline list */}
      {researchAreas.length > 0 && (
        <section className="pb-20 sm:pb-24">
          <div className="max-w-4xl mx-auto px-6 sm:px-8">
            <div className="border-t theme-divider pt-12 sm:pt-14">
              <div className="flex items-baseline justify-between gap-4 mb-8">
                <h2 className="font-serif-academic text-2xl font-normal text-[color:var(--foreground)]">
                  {language === 'zh' ? '研究方向' : 'Research'}
                </h2>
                <button
                  onClick={() => navigateTo('research')}
                  className="text-[13px] theme-muted hover:text-[color:var(--accent-academic)] transition-colors"
                >
                  {language === 'zh' ? '查看全部 →' : 'All areas →'}
                </button>
              </div>

              <div className="divide-y divide-[var(--border)] border-t border-b theme-divider">
                {researchAreas.map((area, index) => (
                  <button
                    key={area.meta.title}
                    onClick={() => navigateTo('research', { areaIndex: index })}
                    className="group w-full text-left py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-8 transition-colors"
                  >
                    <span className="font-serif-academic text-[19px] font-normal text-[color:var(--foreground)] group-hover:text-[color:var(--accent-academic)] transition-colors">
                      {language === 'zh' ? area.meta.title_zh : area.meta.title}
                    </span>
                    {area.keywords.length > 0 && (
                      <span className="text-[13px] theme-muted sm:text-right">
                        {area.keywords
                          .slice(0, 3)
                          .map((kw) => (language === 'zh' ? kw.zh : kw.en))
                          .join(' · ')}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Selected Recent Publications — pure typography */}
      {recentPubs.length > 0 && (
        <section className="pb-24">
          <div className="max-w-4xl mx-auto px-6 sm:px-8">
            <div className="border-t theme-divider pt-12 sm:pt-14">
              <div className="flex items-baseline justify-between gap-4 mb-8">
                <h2 className="font-serif-academic text-2xl font-normal text-[color:var(--foreground)]">
                  {language === 'zh' ? '近期发表' : 'Recent Publications'}
                </h2>
                <button
                  onClick={() => navigateTo('publications')}
                  className="text-[13px] theme-muted hover:text-[color:var(--accent-academic)] transition-colors"
                >
                  {language === 'zh' ? '全部论文 →' : 'All publications →'}
                </button>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {recentPubs.map((pub) => (
                  <article
                    key={pub.id}
                    className="py-5 first:pt-0 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-8"
                  >
                    <span className="sm:w-12 flex-shrink-0 text-[13px] theme-muted tabular-nums">
                      {pub.year}
                    </span>
                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="text-[15.5px] font-medium text-[color:var(--foreground)] leading-snug">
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
                      <p className="text-[13.5px] theme-muted leading-relaxed">
                        {pub.authors.join(', ')}
                      </p>
                      <p className="text-[13.5px] font-serif-academic italic theme-soft">
                        {pub.venue}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
