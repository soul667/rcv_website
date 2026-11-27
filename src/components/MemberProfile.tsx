import { Mail, GraduationCap, Github, Globe, Twitter, Linkedin, FileText } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useLanguage } from './LanguageContext';
import { useRouter } from './Router';
import { BackButton } from './BackButton';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { useEffect, useState } from 'react';
import { getAssetUrl, getContentUrl, getPublicUrl } from '../utils/paths';

interface MemberProfileProps {
  member: {
    id: string;
    name: string;
    nameEn: string;
    title: string;
    titleEn: string;
    email?: string;
    image: string;
    bio: string;
    bioEn: string;
    research: string[];
    researchEn: string[];
    publications: Array<{
      title: string;
      authors: string;
      venue: string;
      year: number;
      link?: string;
    }>;
    markdownContent?: string;
    social?: {
      icon: string;
      icon_pack: string;
      link: string;
    }[];
  };
  onBack: () => void;
  previousPage?: string | null;
}

interface YouTubeEmbedProps {
  videoId: string;
  title: string;
}

type SocialLink = {
  icon: string;
  icon_pack: string;
  link: string;
};

const YouTubeEmbed = ({ videoId, title }: YouTubeEmbedProps) => (
  <div className="my-8 w-full flex justify-center">
    <div
      className="border theme-divider rounded-sm overflow-hidden bg-[var(--background-subtle)]"
      style={{
        width: '100%',
        maxWidth: '960px',
        aspectRatio: '16/9',
      }}
    >
      <iframe
        src={`https://www.youtube.com/embed/${videoId}`}
        title={title}
        className="w-full h-full"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  </div>
);

const parseShortcodes = (content: string): string => {
  return content.replace(
    /\{\{<\s*youtube\s+([^"\s]+)\s+"([^"]+)"\s*>\}\}/g,
    (_match, videoId, title) => {
      return `<youtube-embed data-video-id="${videoId}" data-title="${title}"></youtube-embed>`;
    }
  );
};

const extractSocialLinksFromFrontmatter = (content: string): SocialLink[] => {
  const frontmatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!frontmatterMatch) return [];

  const lines = frontmatterMatch[1].split('\n');
  const socialIndex = lines.findIndex((line) => line.trim() === 'social:');
  if (socialIndex < 0) return [];

  const socialItems: SocialLink[] = [];
  let currentItem: Partial<SocialLink> | null = null;

  const assignKeyValue = (yamlLine: string, target: Partial<SocialLink>) => {
    const keyValue = yamlLine.match(/^\s*([A-Za-z_][\w-]*)\s*:\s*(.+)\s*$/);
    if (!keyValue) return;
    const key = keyValue[1] as 'icon' | 'icon_pack' | 'link';
    const value = keyValue[2].replace(/^["']|["']$/g, '').trim();
    if (key === 'icon' || key === 'icon_pack' || key === 'link') {
      target[key] = value;
    }
  };

  for (let i = socialIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) continue;
    if (/^[A-Za-z_][\w-]*\s*:/.test(trimmed) && !line.startsWith(' ')) break;

    if (/^\s*-\s+/.test(line)) {
      if (currentItem?.link) {
        socialItems.push({
          icon: currentItem.icon || 'globe',
          icon_pack: currentItem.icon_pack || 'fas',
          link: currentItem.link,
        });
      }

      currentItem = {};
      assignKeyValue(line.replace(/^\s*-\s+/, ''), currentItem);
      continue;
    }

    if (currentItem) {
      assignKeyValue(line, currentItem);
    }
  }

  if (currentItem?.link) {
    socialItems.push({
      icon: currentItem.icon || 'globe',
      icon_pack: currentItem.icon_pack || 'fas',
      link: currentItem.link,
    });
  }

  return socialItems;
};

const normalizeSocialLinks = (social: Array<Partial<SocialLink>> = []): SocialLink[] => {
  return social
    .filter((item) => typeof item?.link === 'string' && item.link.trim())
    .map((item) => ({
      icon: item.icon?.trim() || 'globe',
      icon_pack: item.icon_pack?.trim() || 'fas',
      link: item.link!.trim(),
    }));
};

export function MemberProfile({ member, previousPage }: MemberProfileProps) {
  const { language, t } = useLanguage();
  const { navigateTo } = useRouter();
  const [resolvedSocialLinks, setResolvedSocialLinks] = useState<SocialLink[]>(() =>
    normalizeSocialLinks(member.social)
  );

  const handleBack = () => {
    if (previousPage === 'research') {
      navigateTo('research');
    } else if (previousPage === 'publications') {
      navigateTo('publications');
    } else {
      navigateTo('team');
    }
  };

  const getSocialIcon = (iconName: string) => {
    const normalizedIcon = iconName.trim().toLowerCase();
    switch (normalizedIcon) {
      case 'envelope':
        return Mail;
      case 'graduation-cap':
        return GraduationCap;
      case 'github':
        return Github;
      case 'twitter':
        return Twitter;
      case 'linkedin':
        return Linkedin;
      case 'globe':
        return Globe;
      case 'cv':
        return FileText;
      default:
        return Globe;
    }
  };

  const getSocialLabel = (iconName: string, link: string) => {
    const normalizedIcon = iconName.trim().toLowerCase();
    if (normalizedIcon === 'envelope') {
      return link.replace(/^mailto:/, '');
    }
    if (normalizedIcon === 'graduation-cap') return 'Google Scholar';
    if (normalizedIcon === 'github') return 'GitHub';
    if (normalizedIcon === 'twitter') return 'X / Twitter';
    if (normalizedIcon === 'linkedin') return 'LinkedIn';
    if (normalizedIcon === 'cv') return 'CV';
    return 'Website';
  };

  useEffect(() => {
    setResolvedSocialLinks(normalizeSocialLinks(member.social));
  }, [member]);

  useEffect(() => {
    if (resolvedSocialLinks.length > 0) return;

    let isCancelled = false;
    const loadSocialFromMarkdown = async () => {
      try {
        const response = await fetch(getContentUrl(`authors/${member.id}/_index.md`));
        if (!response.ok) return;

        const content = await response.text();
        const extracted = extractSocialLinksFromFrontmatter(content);
        if (!isCancelled && extracted.length > 0) {
          setResolvedSocialLinks(normalizeSocialLinks(extracted));
        }
      } catch (error) {
        // Ignore fallback fetch errors.
      }
    };

    loadSocialFromMarkdown();
    return () => {
      isCancelled = true;
    };
  }, [member.id, resolvedSocialLinks.length]);

  const socialLinks = resolvedSocialLinks;
  const hasEmailInSocial = socialLinks.some((item) => item.icon.toLowerCase() === 'envelope');

  return (
    <div className="theme-page min-h-screen pt-28 pb-24">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <BackButton onClick={handleBack} label={t('team.backToTeam')} />

        {/* Academic CV Header */}
        <header className="flex flex-col-reverse sm:flex-row justify-between gap-8 pb-10 mb-10 border-b theme-divider sm:items-start items-start">
          <div className="flex-1 min-w-0">
            <p className="academic-kicker mb-2">
              {language === 'zh' ? '个人主页 · RCV LAB' : 'Member Profile · RCV Lab'}
            </p>
            <h1 className="font-serif-academic text-3xl sm:text-4xl font-normal tracking-tight text-[color:var(--foreground)] mb-2">
              {language === 'zh' ? member.name : member.nameEn}
            </h1>
            <p className="text-base theme-soft mb-6">
              {language === 'zh' ? member.title : member.titleEn}
            </p>

            {/* Inline Contact / Links */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-mono-academic">
              {member.email && !hasEmailInSocial && (
                <a
                  href={`mailto:${member.email}`}
                  className="inline-flex items-center gap-1.5 theme-soft hover:text-[color:var(--accent-academic)] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{member.email}</span>
                </a>
              )}
              {socialLinks.map((item, index) => {
                const IconComponent = getSocialIcon(item.icon);
                const isMail = item.link.startsWith('mailto:');
                return (
                  <a
                    key={`${item.icon}-${index}`}
                    href={item.link}
                    target={isMail ? undefined : '_blank'}
                    rel={isMail ? undefined : 'noopener noreferrer'}
                    className="inline-flex items-center gap-1.5 theme-soft hover:text-[color:var(--accent-academic)] transition-colors"
                  >
                    <IconComponent className="h-3.5 w-3.5" />
                    <span>{getSocialLabel(item.icon, item.link)}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Portrait */}
          <div className="flex-shrink-0">
            <ImageWithFallback
              src={member.image}
              alt={member.name}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-sm object-cover border theme-divider bg-[var(--background-subtle)]"
              loading="lazy"
            />
          </div>
        </header>

        {/* Body Content */}
        <div className="overflow-x-hidden markdown-custom-wrapper">
          <div className="markdown-body max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                a: ({ href, children }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ),
                img: ({ src, alt, width, ...props }) => {
                  let imageSrc = src;

                  if (src && src.startsWith('/assets/')) {
                    imageSrc = getAssetUrl(src.replace('/assets/', ''));
                  } else if (src && src.startsWith('/content/')) {
                    imageSrc = getPublicUrl(src);
                  } else if (
                    src &&
                    !src.startsWith('http') &&
                    !src.startsWith('/') &&
                    !src.startsWith('data:')
                  ) {
                    if (src.startsWith('authors_research/')) {
                      imageSrc = getAssetUrl(`media/${src}`);
                    } else {
                      imageSrc = getContentUrl(`authors/${member.id}/${src}`);
                    }
                  }

                  return (
                    <div className="my-6 flex flex-col items-center justify-center w-full">
                      <ImageWithFallback
                        src={imageSrc}
                        alt={alt || 'Research image'}
                        className="rounded-sm border theme-divider"
                        style={{
                          maxWidth: width ? `min(100%, ${width}px)` : '100%',
                          height: 'auto',
                          display: 'block',
                          margin: '0 auto',
                        }}
                        {...props}
                      />
                    </div>
                  );
                },
                'youtube-embed': ({
                  'data-video-id': videoId,
                  'data-title': title,
                }: {
                  'data-video-id': string;
                  'data-title': string;
                }) => <YouTubeEmbed videoId={videoId} title={title} />,
              } as any}
            >
              {parseShortcodes(member.markdownContent || member.bio)}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
