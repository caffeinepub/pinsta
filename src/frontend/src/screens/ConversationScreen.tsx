import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetMessages, useGetUserProfile } from '../hooks/useQueries';
import ConversationThread from '../components/messages/ConversationThread';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function ConversationScreen() {
  const { userId } = useParams({ from: '/conversation/$userId' });
  const navigate = useNavigate();
  const { data: messages = [], isLoading } = useGetMessages(userId);
  const { data: profile } = useGetUserProfile(userId);

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="border-b bg-background p-4">
        <div className="container max-w-2xl mx-auto flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/messages' })}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <button
            onClick={() => navigate({ to: `/profile/${userId}` })}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <Avatar className="h-8 w-8">
              {profile?.avatar && <AvatarImage src={profile.avatar.getDirectURL()} />}
              <AvatarFallback>{profile?.displayName?.[0] || 'U'}</AvatarFallback>
            </Avatar>
            <div className="text-left">
              <p className="font-semibold text-sm">{profile?.displayName || 'User'}</p>
              <p className="text-xs text-muted-foreground">@{profile?.username || 'user'}</p>
            </div>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <ConversationThread userId={userId} messages={messages} />
      </div>
    </div>
  );
}
