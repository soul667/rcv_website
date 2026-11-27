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
      <div className="theme-page min-h-screen pt-32 pb-24">
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
          <p className="text-sm theme-muted">
            {language === 'zh' ? '正在加载...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  if (error || areas.length === 0) {
    return (
      <div className="theme-page min-h-screen pt-32 pb-24">
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
          <p className="text-red-500 text-sm mb-4">{error || 'No research areas found'}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-sm underline underline-offset-4 theme-soft hover:text-[color:var(--foreground)]"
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
    <div className="theme-page min-h-screen pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <BackButton onClick={() => navigateTo('home')} className="md:hidden" />

        {/* Quiet Editorial Header */}
        <header className="pb-10 mb-12 border-b theme-divider">
          <h1 className="font-serif-academic text-3xl sm:text-[42px] font-normal tracking-[-0.02em] text-[color:var(--foreground)] mb-3">
            {t('research.title')}
          </h1>
          <p className="text-[15px] theme-muted max-w-xl leading-relaxed">
            {language === 'zh'
              ? '实验室围绕机器人视觉感知与自主智能展开长期基础与应用研究。'
              : 'Core research themes across visual perception, spatial intelligence, and human-robot collaboration.'}
          </p>
        </header>

        {/* Desktop: Quiet Borderless Sidebar + Editorial Body */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-14 items-start">
          <aside className="col-span-4 sticky top-24">
            <nav className="flex flex-col space-y-1">
              {areas.map((area, i) => {
                const isActive = i === safeIndex;
                return (
                  <button
                    key={i}
                    onClick={() => handleTabChange(i)}
                    className={`text-left py-2.5 pl-3.5 border-l transition-colors text-[14.5px] leading-snug ${
                      isActive
                        ? 'border-[var(--accent-academic)] text-[color:var(--foreground)] font-medium'
                        : 'border-transparent theme-muted hover:text-[color:var(--foreground)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {language === 'zh' ? area.meta.title_zh : area.meta.title}
                  </button>
                );
              })}
            </nav>
          </aside>

          <article className="col-span-8 space-y-8">
            <h2 className="font-serif-academic text-2xl sm:text-[28px] font-normal text-[color:var(--foreground)] leading-snug text-balance">
              {language === 'zh' ? active.meta.title_zh : active.meta.title}
            </h2>

            {active.meta.image && (
              <div className="overflow-hidden bg-[var(--background-subtle)] border theme-divider flex items-center justify-center">
                <ImageWithFallback
                  src={active.meta.image}
                  alt={active.meta.title}
                  className="w-full max-h-[420px] object-contain"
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
                <p className="text-[13px] theme-muted leading-relaxed">
                  <span className="text-[color:var(--foreground)] font-medium mr-2">
                    {language === 'zh' ? '关键词：' : 'Topics:'}
                  </span>
                  {active.keywords.map((kw) => (language === 'zh' ? kw.zh : kw.en)).join(' · ')}
                </p>
              </div>
            )}
          </article>
        </div>

        {/* Mobile Stack */}
        <div className="lg:hidden divide-y divide-[var(--border)]">
          {areas.map((area, i) => (
            <article key={i} className="py-10 first:pt-0 space-y-5">
              <h2 className="font-serif-academic text-2xl font-normal text-[color:var(--foreground)]">
                {language === 'zh' ? area.meta.title_zh : area.meta.title}
              </h2>

              {area.meta.image && (
                <div className="overflow-hidden bg-[var(--background-subtle)] border theme-divider flex items-center justify-center">
                  <ImageWithFallback
                    src={area.meta.image}
                    alt={area.meta.title}
                    className="w-full max-h-[320px] object-contain"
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
                <p className="text-xs theme-muted pt-1">
                  {area.keywords.map((kw) => (language === 'zh' ? kw.zh : kw.en)).join(' · ')}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
