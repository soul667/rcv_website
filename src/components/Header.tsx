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
  const eeLogo = getAssetUrl('media/ee-logo.png');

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
    <header className="theme-header fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Lockup */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="flex items-center gap-2">
              <img
                src={logo}
                alt="RCV Lab Logo"
                className="h-8 w-8 object-contain"
              />
              <img
                src={eeLogo}
                alt="SUSTech EEE Logo"
                className="hidden sm:block h-8 w-8 object-contain opacity-85"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-serif-academic text-[16px] sm:text-[17px] font-medium tracking-tight text-[color:var(--foreground)]">
                {language === 'zh' ? '机器人与计算机视觉实验室' : 'RCV Lab'}
              </span>
              <span className="font-mono-academic text-[10px] tracking-[0.12em] uppercase theme-muted hidden sm:block">
                {language === 'zh' ? '南方科技大学 · 电子系' : 'SUSTech · Dept. of EEE'}
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            <div className="flex items-center gap-6">
              {navItems.map((item) => {
                const isActive =
                  currentPage === item.page ||
                  (item.page === 'team' && currentPage === 'member-profile');
                return (
                  <button
                    key={item.page}
                    onClick={() => handleNavClick(item.page)}
                    className={`relative py-1 text-[13.5px] tracking-wide transition-colors duration-150 ${
                      isActive
                        ? 'text-[color:var(--foreground)] font-medium'
                        : 'theme-muted hover:text-[color:var(--foreground)] font-normal'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-[21px] h-[1.5px] bg-[var(--accent-academic)]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="h-4 w-px bg-[var(--border)]" />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleLanguage}
                className="font-mono-academic text-[11.5px] tracking-wider px-2.5 py-1 rounded border border-[color:var(--border)] theme-muted hover:text-[color:var(--foreground)] hover:border-[color:var(--border-strong)] transition-colors"
              >
                {language === 'en' ? '中文' : 'EN'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={themeLabel}
                title={themeLabel}
                className="inline-flex items-center justify-center h-7 w-7 rounded border border-[color:var(--border)] theme-muted hover:text-[color:var(--foreground)] hover:border-[color:var(--border-strong)] transition-colors"
              >
                <ThemeIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </nav>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              className="font-mono-academic text-[11px] px-2 py-1 rounded border border-[color:var(--border)] theme-muted"
            >
              {language === 'en' ? '中文' : 'EN'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeLabel}
              className="inline-flex items-center justify-center h-8 w-8 rounded border border-[color:var(--border)] theme-muted"
            >
              <ThemeIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex items-center justify-center h-8 w-8 rounded border border-[color:var(--border)] text-[color:var(--foreground)]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Panel */}
      {mobileOpen && (
        <div className="md:hidden border-t theme-divider bg-[var(--background)]">
          <div className="max-w-5xl mx-auto px-5 py-3 flex flex-col">
            {navItems.map((item) => {
              const isActive =
                currentPage === item.page ||
                (item.page === 'team' && currentPage === 'member-profile');
              return (
                <button
                  key={item.page}
                  onClick={() => handleNavClick(item.page)}
                  className={`text-left py-2.5 text-sm border-b theme-divider last:border-b-0 transition-colors ${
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
