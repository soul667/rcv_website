import { useLanguage } from './LanguageContext';

export function Footer() {
  const { language } = useLanguage();

  const emailAddress = 'yantc@mail.sustech.edu.cn';
  const address =
    language === 'zh'
      ? '南方科技大学 电子与电气工程系 · 深圳'
      : 'Dept. of Electronic and Electrical Engineering, SUSTech · Shenzhen';

  return (
    <footer className="theme-page mt-auto">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <div className="border-t theme-divider py-10 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 text-[13px] theme-muted">
          <div className="space-y-1">
            <p className="font-serif-academic text-[15px] text-[color:var(--foreground)]">
              {language === 'zh'
                ? '机器人与计算机视觉实验室'
                : 'Robotics and Computer Vision Lab'}
            </p>
            <p>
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

          <div className="flex flex-col sm:items-end gap-1">
            <a
              href={`mailto:${emailAddress}`}
              className="hover:text-[color:var(--accent-academic)] transition-colors"
            >
              {emailAddress}
            </a>
            <p className="text-xs opacity-75">© 2020–2026 RCV Lab</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
