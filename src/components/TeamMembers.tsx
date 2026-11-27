import { ImageWithFallback } from './figma/ImageWithFallback';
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
      className="group flex items-center gap-4 py-2 cursor-pointer"
    >
      <div
        className={`flex-shrink-0 overflow-hidden bg-[var(--background-subtle)] border theme-divider ${
          featured ? 'w-20 h-20' : 'w-14 h-14 sm:w-16 sm:h-16'
        }`}
      >
        <ImageWithFallback
          src={member.image}
          alt={member.name}
          className="w-full h-full object-cover transition-opacity duration-200 group-hover:opacity-90"
          loading="lazy"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-[15px] font-medium text-[color:var(--foreground)] group-hover:text-[color:var(--accent-academic)] transition-colors truncate">
          {language === 'zh' ? member.name : member.nameEn}
        </h4>
        <p
          className={`text-[13px] theme-muted mt-0.5 leading-snug ${
            featured ? 'line-clamp-2' : 'truncate'
          }`}
        >
          {language === 'zh' ? member.title : member.titleEn}
        </p>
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
      <div className="flex items-baseline justify-between pb-2.5 mb-6 border-b theme-divider">
        <h2 className="font-serif-academic text-xl font-normal text-[color:var(--foreground)]">
          {title}
        </h2>
        <span className="text-xs theme-muted tabular-nums">{members.length}</span>
      </div>

      <div
        className={`grid gap-x-8 gap-y-4 ${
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

  if (loading) {
    return (
      <section id="team" className={sectionClassName}>
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
          <p className="text-sm theme-muted">
            {language === 'zh' ? '正在加载...' : 'Loading...'}
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="team" className={sectionClassName}>
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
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
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        {/* Serene Editorial Header */}
        <header className="pb-8 mb-10 border-b theme-divider">
          <h1 className="font-serif-academic text-3xl sm:text-[42px] font-normal tracking-[-0.02em] text-[color:var(--foreground)] mb-3">
            {t('team.title')}
          </h1>
          <p className="text-[14.5px] theme-muted">
            {language === 'zh'
              ? '点击成员姓名可查看个人学术主页与研究成果。'
              : 'Select any member to view their biography, research interests, and publications.'}
          </p>
        </header>

        {/* Unframed Group Photo */}
        {activeSlide && (
          <figure className="mb-16">
            <div className="relative overflow-hidden bg-[var(--background-subtle)] aspect-[16/9] sm:aspect-[2/1]">
              <ImageWithFallback
                key={activeSlide.image}
                src={activeSlide.image}
                alt={activeSlide.alt}
                className="w-full h-full object-cover"
              />
            </div>

            {slideCount > 1 && (
              <figcaption className="mt-3 flex items-center justify-between text-xs theme-muted">
                <span className="truncate opacity-80">
                  {language === 'zh' ? 'RCV 实验室合影' : 'RCV Lab Group Photo'}
                </span>
                <div className="flex items-center gap-3 tabular-nums flex-shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount)
                    }
                    aria-label="Previous photo"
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
                    aria-label="Next photo"
                    className="hover:text-[color:var(--foreground)] transition-colors px-1"
                  >
                    →
                  </button>
                </div>
              </figcaption>
            )}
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

        {/* Alumni */}
        <section id="alumni-section" className="pt-2">
          <div className="pb-2.5 mb-6 border-b theme-divider">
            <h2 className="font-serif-academic text-xl font-normal text-[color:var(--foreground)]">
              {t('team.alumni')}
            </h2>
          </div>

          <div className="markdown-custom-wrapper">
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
