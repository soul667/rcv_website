import { ImageWithFallback } from './figma/ImageWithFallback';
import { ChevronLeft, ChevronRight, Mail } from 'lucide-react';
import { useLanguage } from './LanguageContext';
import { useState, useEffect } from 'react';
import { loadAllAuthors, categorizeAuthors, AuthorData } from '../utils/authorLoader';
import { getTeamCarouselConfig } from '../utils/config';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { getAssetUrl } from '../utils/paths';

let cachedAuthors: AuthorData[] | null = null;

interface TeamMembersProps {
  onMemberClick?: (member: AuthorData) => void;
  sectionClassName?: string;
}

function MemberCard({
  member,
  language,
  onClick,
  featured = false,
}: {
  member: AuthorData;
  language: 'en' | 'zh';
  onClick?: (member: AuthorData) => void;
  featured?: boolean;
}) {
  return (
    <div
      id={`member-${member.id}`}
      onClick={() => onClick?.(member)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(member);
        }
      }}
      className="group flex items-start gap-4 p-4 rounded-sm border border-transparent hover:border-[color:var(--border)] hover:bg-[var(--background-subtle)] transition-colors cursor-pointer"
    >
      <div
        className={`flex-shrink-0 overflow-hidden rounded-sm border theme-divider bg-[var(--background-subtle)] ${
          featured ? 'w-20 h-20 sm:w-24 sm:h-24' : 'w-16 h-16 sm:w-[72px] sm:h-[72px]'
        }`}
      >
        <ImageWithFallback
          src={member.image}
          alt={member.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        <h4 className="text-[15.5px] font-medium text-[color:var(--foreground)] group-hover:text-[color:var(--accent-academic)] transition-colors truncate">
          {language === 'zh' ? member.name : member.nameEn}
        </h4>
        <p className="text-[13px] theme-muted mt-0.5 leading-snug">
          {language === 'zh' ? member.title : member.titleEn}
        </p>
        {member.email && (
          <a
            href={`mailto:${member.email}`}
            onClick={(e) => e.stopPropagation()}
            className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-mono-academic theme-muted hover:text-[color:var(--foreground)] transition-colors max-w-full"
          >
            <Mail className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{member.email}</span>
          </a>
        )}
      </div>
    </div>
  );
}

function MemberGroup({
  title,
  members,
  language,
  onMemberClick,
  featured = false,
}: {
  title: string;
  members: AuthorData[];
  language: 'en' | 'zh';
  onMemberClick?: (member: AuthorData) => void;
  featured?: boolean;
}) {
  if (members.length === 0) return null;

  return (
    <section className="mb-14">
      <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 border-b theme-divider">
        <h3 className="font-serif-academic text-xl sm:text-2xl font-normal text-[color:var(--foreground)]">
          {title}
        </h3>
        <span className="font-mono-academic text-xs theme-muted tabular-nums">
          {String(members.length).padStart(2, '0')}
        </span>
      </div>

      <div
        className={`grid gap-2 ${
          featured
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {members.map((member) => (
          <MemberCard
            key={member.id}
            member={member}
            language={language}
            onClick={onMemberClick}
            featured={featured}
          />
        ))}
      </div>
    </section>
  );
}

export function TeamMembers({
  onMemberClick,
  sectionClassName = 'theme-page py-20',
}: TeamMembersProps) {
  const { language, t } = useLanguage();
  const [authors, setAuthors] = useState<AuthorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [alumniContent, setAlumniContent] = useState('');
  const [alumniLoading, setAlumniLoading] = useState(true);
  const [alumniError, setAlumniError] = useState<string | null>(null);
  const teamCarouselConfig = getTeamCarouselConfig();
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (teamCarouselConfig.autoPlay && teamCarouselConfig.slides.length > 1) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % teamCarouselConfig.slides.length);
      }, teamCarouselConfig.slideDuration);
      return () => clearInterval(timer);
    }
  }, [teamCarouselConfig.autoPlay, teamCarouselConfig.slideDuration, teamCarouselConfig.slides.length]);

  useEffect(() => {
    const loadAuthorsData = async () => {
      try {
        setLoading(true);
        if (cachedAuthors) {
          setAuthors(cachedAuthors);
        } else {
          const authorsData = await loadAllAuthors();
          cachedAuthors = authorsData;
          setAuthors(authorsData);
        }
      } catch (err) {
        console.error('Error loading authors:', err);
        setError('Failed to load team members');
      } finally {
        setLoading(false);
      }
    };
    loadAuthorsData();
  }, []);

  useEffect(() => {
    let isCancelled = false;
    const loadAlumni = async () => {
      setAlumniLoading(true);
      setAlumniError(null);
      try {
        const url = getAssetUrl(`docs/${language === 'zh' ? 'alumni_zh.md' : 'alumni_en.md'}`);
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Failed to load alumni content (${response.status})`);
        }
        const text = await response.text();
        if (!isCancelled) {
          setAlumniContent(text);
        }
      } catch (err) {
        if (!isCancelled) {
          setAlumniError('Failed to load alumni information.');
        }
      } finally {
        if (!isCancelled) {
          setAlumniLoading(false);
        }
      }
    };
    loadAlumni();
    return () => {
      isCancelled = true;
    };
  }, [language]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % teamCarouselConfig.slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + teamCarouselConfig.slides.length) % teamCarouselConfig.slides.length
    );
  };

  if (loading) {
    return (
      <section id="team" className={sectionClassName}>
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="font-mono-academic text-xs uppercase tracking-wider theme-muted">
            {language === 'zh' ? '正在加载成员列表...' : 'Loading team members...'}
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="team" className={sectionClassName}>
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="text-red-500 text-sm">{error}</p>
        </div>
      </section>
    );
  }

  const {
    faculty,
    phdStudents,
    masterStudents,
    researchAssociates,
    researchAssistants,
    administrativeAssistants,
    others,
  } = categorizeAuthors(authors);

  const slideCount = teamCarouselConfig.slides.length;
  const activeSlide = teamCarouselConfig.slides[currentSlide];

  return (
    <section id="team" className={sectionClassName}>
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Editorial Page Header */}
        <header className="pb-10 mb-10 border-b theme-divider">
          <p className="academic-kicker mb-3">
            {language === 'zh' ? '团队成员 · RCV LAB' : 'People · RCV Lab'}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h1 className="font-serif-academic text-3xl sm:text-5xl font-normal tracking-tight text-[color:var(--foreground)]">
              {t('team.title')}
            </h1>
            <span className="font-mono-academic text-xs theme-muted tabular-nums">
              {authors.length} {language === 'zh' ? '位在读与教研成员' : 'active members'}
            </span>
          </div>
        </header>

        {/* Framed Group Photo Showcase */}
        {activeSlide && (
          <figure className="mb-16">
            <div className="relative overflow-hidden rounded-sm border theme-divider bg-[var(--background-subtle)] aspect-[16/9] sm:aspect-[21/9]">
              <ImageWithFallback
                key={activeSlide.image}
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="w-full h-full object-cover"
              />
            </div>

            <figcaption className="mt-3 flex items-center justify-between gap-4 text-xs theme-muted">
              <span className="truncate">
                {activeSlide.alt || (language === 'zh' ? 'RCV 实验室合影' : 'RCV Lab Group Photo')}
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
                      aria-label="Previous photo"
                      className="inline-flex h-6 w-6 items-center justify-center rounded border border-[color:var(--border)] hover:border-[color:var(--border-strong)] hover:text-[color:var(--foreground)] transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next photo"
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

        {/* Categorized Member Groups */}
        <MemberGroup
          title={t('team.faculty')}
          members={faculty}
          language={language}
          onMemberClick={onMemberClick}
          featured
        />
        <MemberGroup
          title={t('team.phd')}
          members={phdStudents}
          language={language}
          onMemberClick={onMemberClick}
        />
        <MemberGroup
          title={t('team.master')}
          members={masterStudents}
          language={language}
          onMemberClick={onMemberClick}
        />
        <MemberGroup
          title={t('team.researchAssociates')}
          members={researchAssociates}
          language={language}
          onMemberClick={onMemberClick}
        />
        <MemberGroup
          title={t('team.researchAssistants')}
          members={researchAssistants}
          language={language}
          onMemberClick={onMemberClick}
        />
        <MemberGroup
          title={t('team.adminAssistants')}
          members={administrativeAssistants}
          language={language}
          onMemberClick={onMemberClick}
        />
        <MemberGroup
          title={t('team.others')}
          members={others}
          language={language}
          onMemberClick={onMemberClick}
        />

        {/* Alumni Section */}
        <section id="alumni-section" className="pt-4">
          <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 border-b theme-divider">
            <h3 className="font-serif-academic text-xl sm:text-2xl font-normal text-[color:var(--foreground)]">
              {t('team.alumni')}
            </h3>
          </div>

          <div className="markdown-custom-wrapper max-w-4xl">
            <div className="markdown-body">
              {alumniLoading && <p className="theme-muted text-sm">{t('loading') || 'Loading...'}</p>}
              {alumniError && <p className="text-red-500 text-sm">{alumniError}</p>}
              {!alumniLoading && !alumniError && (
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {alumniContent}
                </ReactMarkdown>
              )}
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
