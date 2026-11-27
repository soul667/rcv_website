import { useLanguage } from './LanguageContext';

export function Footer() {
  const { language } = useLanguage();

  const emailAddress = 'yantc@mail.sustech.edu.cn';
  const address =
    language === 'zh'
      ? '中国深圳 · 南方科技大学 电子与电气工程系'
      : 'Dept. of Electronic and Electrical Engineering, SUSTech, Shenzhen';

  return (
    <footer className="theme-page border-t theme-divider mt-auto">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-serif-academic text-base text-[color:var(--foreground)]">
              {language === 'zh'
                ? '机器人与计算机视觉实验室 (RCV Lab)'
                : 'Robotics and Computer Vision Lab (RCV Lab)'}
            </p>
            <p className="text-xs theme-muted">
              <a
                href="https://maps.google.com/?q=Southern+University+of+Science+and+Technology"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[color:var(--foreground)] transition-colors"
              >
                {address}
              </a>
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-1.5 text-xs theme-muted">
            <a
              href={`mailto:${emailAddress}`}
              className="font-mono-academic hover:text-[color:var(--accent-academic)] transition-colors"
            >
              {emailAddress}
            </a>
            <p className="font-mono-academic text-[11px] opacity-80">
              © 2020–2026 RCV Lab, SUSTech
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
