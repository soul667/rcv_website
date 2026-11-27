import { TeamMembers } from '../TeamMembers';
import { BackButton } from '../BackButton';
import { useRouter } from '../Router';

interface TeamPageProps {
  onMemberClick?: (member: any) => void;
}

export function TeamPage({ onMemberClick }: TeamPageProps) {
  const { navigateTo } = useRouter();

  const handleMemberClick = (member: any) => {
    if (onMemberClick) {
      onMemberClick(member);
    } else {
      navigateTo('member-profile', member);
    }
  };

  return (
    <div className="theme-page min-h-screen pt-24">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <BackButton onClick={() => navigateTo('home')} className="md:hidden" />
      </div>
      <TeamMembers onMemberClick={handleMemberClick} sectionClassName="theme-page pt-8 pb-24" />
    </div>
  );
}
