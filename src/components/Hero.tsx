import { useState, useEffect } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useLanguage } from './LanguageContext';
import { getHeroConfig } from '../utils/config';

export function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { language } = useLanguage();
  const heroConfig = getHeroConfig();

  useEffect(() => {
    heroConfig.slides.forEach((slide) => {
      const img = new Image();
      img.src = slide.image;
    });
  }, [heroConfig.slides]);

  useEffect(() => {
    if (heroConfig.autoPlay && heroConfig.slides.length > 1) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % heroConfig.slides.length);
      }, heroConfig.slideDuration);
      return () => clearInterval(timer);
    }
  }, [heroConfig.autoPlay, heroConfig.slideDuration, heroConfig.slides.length]);

  const slideCount = heroConfig.slides.length;
  const activeSlide = heroConfig.slides[currentSlide];

  return (
    <section id="home" className="theme-page pt-32 sm:pt-36 pb-14 sm:pb-16">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        {/* Serene Editorial Title */}
        <div className="max-w-3xl">
          <p className="text-[13px] theme-muted mb-4 tracking-wide">
            {language === 'zh'
              ? '南方科技大学 · 电子与电气工程系'
              : 'Southern University of Science and Technology · Dept. of EEE'}
          </p>

          <h1 className="font-serif-academic text-3xl sm:text-[44px] font-normal tracking-[-0.02em] text-[color:var(--foreground)] leading-[1.15] mb-5 text-balance">
            {language === 'zh'
              ? '机器人与计算机视觉实验室'
              : 'Robotics and Computer Vision Lab'}
          </h1>

          <p className="text-[16px] sm:text-[17px] leading-[1.8] theme-soft font-normal max-w-2xl">
            {language === 'zh'
              ? '探索机器人在真实环境中的视觉感知、同步定位与建图（SLAM）、语义场景理解、偏振视觉与人机交互。'
              : 'Research in visual perception, simultaneous localization and mapping (SLAM), semantic scene understanding, polarization imaging, and human-robot interaction.'}
          </p>
        </div>

        {/* Unframed Editorial Photograph */}
        {activeSlide && (
          <figure className="mt-12 sm:mt-14">
            <div className="relative overflow-hidden bg-[var(--background-subtle)] aspect-[16/9] sm:aspect-[2/1]">
              <ImageWithFallback
                key={activeSlide.image}
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="w-full h-full object-cover object-[50%_20%] transition-opacity duration-500"
              />
            </div>

            {slideCount > 1 && (
              <figcaption className="mt-3 flex items-center justify-between text-xs theme-muted">
                <span className="truncate opacity-80">
                  {language === 'zh' ? 'RCV 实验室 · 深圳' : 'RCV Lab, Shenzhen'}
                </span>

                <div className="flex items-center gap-3 tabular-nums flex-shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount)
                    }
                    aria-label="Previous slide"
                    className="hover:text-[color:var(--foreground)] transition-colors px-1"
                  >
                    ←
                  </button>
                  <span className="opacity-75">
                    {currentSlide + 1} / {slideCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentSlide((prev) => (prev + 1) % slideCount)}
                    aria-label="Next slide"
                    className="hover:text-[color:var(--foreground)] transition-colors px-1"
                  >
                    →
                  </button>
                </div>
              </figcaption>
            )}
          </figure>
        )}
      </div>
    </section>
  );
}
