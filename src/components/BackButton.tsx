import { ArrowLeft } from 'lucide-react';
import { useLanguage } from './LanguageContext';

interface BackButtonProps {
  onClick: () => void;
  label?: string;
  theme?: 'dark' | 'light';
  className?: string;
}

export function BackButton({ onClick, label, className = '' }: BackButtonProps) {
  const { language } = useLanguage();
  const defaultLabel = language === 'zh' ? '返回主页' : 'Back to Home';

  return (
    <button
      onClick={onClick}
      className={`group mb-6 inline-flex items-center gap-2 text-xs font-mono-academic uppercase tracking-wider theme-muted hover:text-[color:var(--foreground)] transition-colors ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
      <span>{label ?? defaultLabel}</span>
    </button>
  );
}
