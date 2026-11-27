import { useLanguage } from '../LanguageContext';
import { useRouter } from '../Router';
import { BackButton } from '../BackButton';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { useState, useEffect, useCallback } from 'react';
import { loadResearchAreas, ResearchArea } from '../../utils/researchLoader';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

export function ResearchPage() {
  const { language, t } = useLanguage();
  const { navigateTo, pageData } = useRouter();
  const [areas, setAreas] = useState<ResearchArea[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(() =>
    typeof pageData?.areaIndex === 'number' ? pageData.areaIndex : 0
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof pageData?.areaIndex === 'number') {
      setActiveIndex(pageData.areaIndex);
    }
  }, [pageData]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const areasData = await loadResearchAreas();
        setAreas(areasData);
      } catch (err) {
        console.error('Error loading research data:', err);
        setError('Failed to load research areas');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleTabChange = useCallback(
    (index: number) => {
      if (index === activeIndex) return;
      setActiveIndex(index);
    },
    [activeIndex]
  );

  if (loading) {
    return (
      <div className="theme-page min-h-screen pt-32 pb-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="font-mono-academic text-xs uppercase tracking-wider theme-muted">
            {language === 'zh' ? '正在加载研究方向...' : 'Loading research areas...'}
          </p>
        </div>
      </div>
    );
  }

  if (error || areas.length === 0) {
    return (
      <div className="theme-page min-h-screen pt-32 pb-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="text-red-500 text-sm mb-4">{error || 'No research areas found'}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-xs font-mono-academic uppercase tracking-wider px-4 py-2 border theme-divider hover:border-[color:var(--border-strong)] transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const safeIndex = activeIndex >= 0 && activeIndex < areas.length ? activeIndex : 0;
  const active = areas[safeIndex];

  return (
    <div className="theme-page min-h-screen pt-28 pb-24">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <BackButton onClick={() => navigateTo('home')} className="md:hidden" />

        {/* Editorial Page Header */}
        <header className="pb-10 mb-12 border-b theme-divider">
          <p className="academic-kicker mb-3">
            {language === 'zh' ? '研究方向 · RCV LAB' : 'Research · RCV Lab'}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h1 className="font-serif-academic text-3xl sm:text-5xl font-normal tracking-tight text-[color:var(--foreground)]">
              {t('research.title')}
            </h1>
            <span className="font-mono-academic text-xs theme-muted tabular-nums">
              {String(areas.length).padStart(2, '0')} {language === 'zh' ? '个核心方向' : 'focus areas'}
            </span>
          </div>
        </header>

        {/* Desktop View: Index Sidebar + Editorial Detail */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-12 items-start">
          {/* Left Index */}
          <aside className="col-span-4 sticky top-24">
            <nav className="border-t theme-divider divide-y divide-[var(--border)]">
              {areas.map((area, i) => {
                const isActive = i === safeIndex;
                return (
                  <button
                    key={i}
                    onClick={() => handleTabChange(i)}
                    className={`relative w-full text-left py-4 pl-4 pr-3 transition-colors flex items-baseline gap-3 ${
                      isActive
                        ? 'text-[color:var(--foreground)] bg-[var(--background-subtle)]'
                        : 'theme-muted hover:text-[color:var(--foreground)] hover:bg-[var(--overlay)]'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-[var(--accent-academic)]" />
                    )}
                    <span className="font-mono-academic text-[11px] opacity-70 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={`text-sm leading-snug ${isActive ? 'font-medium' : 'font-normal'}`}>
                      {language === 'zh' ? area.meta.title_zh : area.meta.title}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Content */}
          <article className="col-span-8 space-y-8">
            <div className="space-y-3">
              <span className="font-mono-academic text-xs theme-muted">
                {String(safeIndex + 1).padStart(2, '0')} / {String(areas.length).padStart(2, '0')}
              </span>
              <h2 className="font-serif-academic text-3xl font-normal text-[color:var(--foreground)] leading-snug">
                {language === 'zh' ? active.meta.title_zh : active.meta.title}
              </h2>
            </div>

            {active.meta.image && (
              <div className="overflow-hidden rounded-sm border theme-divider bg-[var(--background-subtle)] aspect-[16/9]">
                <ImageWithFallback
                  src={active.meta.image}
                  alt={active.meta.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="markdown-custom-wrapper">
              <div className="markdown-body">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                  components={{
                    img: ({ src, alt, ...props }) => (
                      <ImageWithFallback src={src} alt={alt} {...props} />
                    ),
                  }}
                >
                  {language === 'zh' ? active.description.zh : active.description.en}
                </ReactMarkdown>
              </div>
            </div>

            {active.keywords.length > 0 && (
              <div className="pt-6 border-t theme-divider">
                <p className="academic-kicker mb-3">
                  {language === 'zh' ? '关键词' : 'Keywords'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {active.keywords.map((kw, ki) => (
                    <span
                      key={ki}
                      className="font-mono-academic text-[11.5px] px-2.5 py-1 rounded-sm bg-[var(--background-subtle)] border theme-divider theme-soft"
                    >
                      {language === 'zh' ? kw.zh : kw.en}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>
        </div>

        {/* Mobile View: Clean Hairline Stack */}
        <div className="lg:hidden divide-y divide-[var(--border)]">
          {areas.map((area, i) => (
            <article key={i} className="py-10 first:pt-0 space-y-5">
              <div>
                <span className="font-mono-academic text-[11px] theme-muted block mb-1.5">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2 className="font-serif-academic text-2xl font-normal text-[color:var(--foreground)]">
                  {language === 'zh' ? area.meta.title_zh : area.meta.title}
                </h2>
              </div>

              {area.meta.image && (
                <div className="overflow-hidden rounded-sm border theme-divider bg-[var(--background-subtle)] aspect-[16/9]">
                  <ImageWithFallback
                    src={area.meta.image}
                    alt={area.meta.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="markdown-custom-wrapper">
                <div className="markdown-body">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                    components={{
                      img: ({ src, alt, ...props }) => (
                        <ImageWithFallback src={src} alt={alt} {...props} />
                      ),
                    }}
                  >
                    {language === 'zh' ? area.description.zh : area.description.en}
                  </ReactMarkdown>
                </div>
              </div>

              {area.keywords.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {area.keywords.map((kw, ki) => (
                    <span
                      key={ki}
                      className="font-mono-academic text-[11px] px-2 py-0.5 rounded-sm bg-[var(--background-subtle)] border theme-divider theme-muted"
                    >
                      {language === 'zh' ? kw.zh : kw.en}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
