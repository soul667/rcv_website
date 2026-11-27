import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useLanguage } from './LanguageContext';
import { useRouter } from './Router';
import { getHeroConfig } from '../utils/config';

export function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { language } = useLanguage();
  const { navigateTo } = useRouter();
  const heroConfig = getHeroConfig();

  useEffect(() => {
    if (heroConfig.autoPlay && heroConfig.slides.length > 1) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % heroConfig.slides.length);
      }, heroConfig.slideDuration);
      return () => clearInterval(timer);
    }
  }, [heroConfig.autoPlay, heroConfig.slideDuration, heroConfig.slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroConfig.slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroConfig.slides.length) % heroConfig.slides.length);
  };

  const slideCount = heroConfig.slides.length;
  const activeSlide = heroConfig.slides[currentSlide];

  return (
    <section id="home" className="theme-page pt-28 sm:pt-32 pb-12 sm:pb-16 border-b theme-divider">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Editorial Title Block */}
        <div className="max-w-3xl">
          <p className="academic-kicker mb-4">
            {language === 'zh'
              ? '南方科技大学 · 电子与电气工程系 · 深圳市机器人视觉与导航重点实验室（筹）'
              : 'Southern University of Science and Technology · Dept. of EEE'}
          </p>

          <h1 className="font-serif-academic text-4xl sm:text-5xl md:text-[54px] font-normal tracking-tight text-[color:var(--foreground)] leading-[1.12] mb-6">
            {language === 'zh'
              ? '机器人与计算机视觉实验室'
              : 'Robotics and Computer Vision Lab'}
          </h1>

          <p className="text-[16px] sm:text-[17px] leading-[1.75] theme-soft font-normal max-w-2xl mb-8">
            {language === 'zh'
              ? '致力于机器人在真实环境中的视觉感知、同步定位与建图（SLAM）、语义场景理解、偏振视觉与人机交互等基础理论与系统研究。'
              : 'Advancing visual perception, simultaneous localization and mapping (SLAM), semantic scene understanding, polarization imaging, and human-robot interaction for real-world autonomous robots.'}
          </p>

          {/* Inline Academic Navigation Links */}
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm">
            <button
              onClick={() => navigateTo('research')}
              className="group inline-flex items-center gap-1.5 font-medium text-[color:var(--foreground)] hover:text-[color:var(--accent-academic)] transition-colors"
            >
              <span>{language === 'zh' ? '研究方向' : 'Research Areas'}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              onClick={() => navigateTo('publications')}
              className="group inline-flex items-center gap-1.5 font-medium text-[color:var(--foreground)] hover:text-[color:var(--accent-academic)] transition-colors"
            >
              <span>{language === 'zh' ? '论文发表' : 'Publications'}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              onClick={() => navigateTo('team')}
              className="group inline-flex items-center gap-1.5 font-medium text-[color:var(--foreground)] hover:text-[color:var(--accent-academic)] transition-colors"
            >
              <span>{language === 'zh' ? '团队成员' : 'People'}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Framed Laboratory Showcase Figure */}
        {activeSlide && (
          <figure className="mt-10 sm:mt-12">
            <div className="relative overflow-hidden rounded-sm border theme-divider bg-[var(--background-subtle)] aspect-[16/9] sm:aspect-[21/9]">
              <ImageWithFallback
                key={activeSlide.image}
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="w-full h-full object-cover object-[50%_25%] transition-opacity duration-500"
              />
            </div>

            <figcaption className="mt-3 flex items-center justify-between gap-4 text-xs theme-muted">
              <span className="truncate">
                {activeSlide.alt || (language === 'zh' ? 'RCV 实验室实景' : 'RCV Lab Research Environment')}
              </span>

              {slideCount > 1 && (
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-mono-academic text-[11px] tabular-nums">
                    {String(currentSlide + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={prevSlide}
                      aria-label="Previous slide"
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-[color:var(--border)] hover:border-[color:var(--border-strong)] hover:text-[color:var(--foreground)] transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next slide"
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-[color:var(--border)] hover:border-[color:var(--border-strong)] hover:text-[color:var(--foreground)] transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
