import { useNavigate } from '@tanstack/react-router';
import type { Principal } from '@dfinity/principal';
import type { UserProfile } from '../../backend';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface InboxListProps {
  conversations: Principal[];
  profiles: UserProfile[];
}

export default function InboxList({ conversations, profiles }: InboxListProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-2">
      {conversations.map((principal) => {
        const profile = profiles.find((p) => p.username === principal.toString());
        return (
          <button
            key={principal.toString()}
            onClick={() => navigate({ to: `/conversation/${principal.toString()}` })}
            className="flex items-center gap-3 w-full p-4 hover:bg-muted rounded-lg transition-colors border"
          >
            <Avatar className="h-12 w-12">
              {profile?.avatar && <AvatarImage src={profile.avatar.getDirectURL()} />}
              <AvatarFallback>{profile?.displayName?.[0] || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 text-left">
              <p className="font-semibold text-sm">{profile?.displayName || 'User'}</p>
              <p className="text-xs text-muted-foreground">@{profile?.username || 'user'}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
