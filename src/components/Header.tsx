import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from './LanguageContext';
import { useRouter } from './Router';
import { useTheme } from './ThemeContext';
import { getAssetUrl } from '../utils/paths';

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { language, toggleLanguage, t } = useLanguage();
  const { navigateTo, currentPage } = useRouter();
  const { theme, toggleTheme } = useTheme();

  const logo = getAssetUrl('media/logo.png');

  const navItems = [
    { label: t('nav.home'), page: 'home' as const },
    { label: t('nav.research'), page: 'research' as const },
    { label: t('nav.publications'), page: 'publications' as const },
    { label: t('nav.team'), page: 'team' as const },
  ];

  const handleNavClick = (page: (typeof navItems)[0]['page']) => {
    navigateTo(page);
    setMobileOpen(false);
  };

  const ThemeIcon = theme === 'dark' ? Sun : Moon;
  const themeLabel =
    language === 'zh'
      ? `切换到${theme === 'dark' ? '明亮' : '深色'}模式`
      : `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;

  return (
    <header className="theme-header fixed top-0 left-0 right-0 z-50 border-b">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Quiet Brand Lockup */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 text-left focus:outline-none group"
          >
            <img
              src={logo}
              alt="RCV Lab"
              className="h-6 w-6 object-contain opacity-90 group-hover:opacity-100 transition-opacity"
            />
            <span className="font-serif-academic text-[17px] font-normal tracking-tight text-[color:var(--foreground)]">
              {language === 'zh' ? 'RCV 实验室' : 'RCV Lab'}
            </span>
          </button>

          {/* Desktop Navigation — borderless, whisper-quiet */}
          <nav className="hidden md:flex items-center gap-7">
            {navItems.map((item) => {
              const isActive =
                currentPage === item.page ||
                (item.page === 'team' && currentPage === 'member-profile');
              return (
                <button
                  key={item.page}
                  onClick={() => handleNavClick(item.page)}
                  className={`text-[13.5px] transition-colors duration-150 ${
                    isActive
                      ? 'text-[color:var(--foreground)] font-medium underline decoration-[var(--accent-academic)] decoration-[1.5px] underline-offset-[6px]'
                      : 'theme-muted hover:text-[color:var(--foreground)] font-normal'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="flex items-center gap-4 pl-3 text-[13px]">
              <button
                type="button"
                onClick={toggleLanguage}
                className="theme-muted hover:text-[color:var(--foreground)] transition-colors"
              >
                {language === 'en' ? '中文' : 'EN'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={themeLabel}
                title={themeLabel}
                className="theme-muted hover:text-[color:var(--foreground)] transition-colors"
              >
                <ThemeIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </nav>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-4">
            <button
              type="button"
              onClick={toggleLanguage}
              className="text-xs theme-muted hover:text-[color:var(--foreground)]"
            >
              {language === 'en' ? '中文' : 'EN'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeLabel}
              className="theme-muted hover:text-[color:var(--foreground)]"
            >
              <ThemeIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="text-[color:var(--foreground)]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t theme-divider bg-[var(--background)]">
          <div className="max-w-4xl mx-auto px-6 py-4 flex flex-col gap-3">
            {navItems.map((item) => {
              const isActive =
                currentPage === item.page ||
                (item.page === 'team' && currentPage === 'member-profile');
              return (
                <button
                  key={item.page}
                  onClick={() => handleNavClick(item.page)}
                  className={`text-left text-sm py-1 transition-colors ${
                    isActive
                      ? 'text-[color:var(--accent-academic)] font-medium'
                      : 'theme-soft'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
