import { useNavigate } from '@tanstack/react-router';
import type { MediaPost } from '../../backend';
import { useGetUserProfile } from '../../hooks/useQueries';
import MediaRenderer from '../media/MediaRenderer';
import LikeButton from '../posts/LikeButton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface FeedCardProps {
  post: MediaPost;
}

export default function FeedCard({ post }: FeedCardProps) {
  const navigate = useNavigate();
  const { data: authorProfile } = useGetUserProfile(post.author.toString());

  return (
    <div className="bg-card rounded-lg overflow-hidden border">
      <div className="flex items-center gap-3 p-4">
        <button
          onClick={() => navigate({ to: `/profile/${post.author.toString()}` })}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <Avatar>
            {authorProfile?.avatar && (
              <AvatarImage src={authorProfile.avatar.getDirectURL()} />
            )}
            <AvatarFallback>{authorProfile?.displayName?.[0] || 'U'}</AvatarFallback>
          </Avatar>
          <div className="text-left">
            <p className="font-semibold text-sm">{authorProfile?.displayName || 'User'}</p>
            <p className="text-xs text-muted-foreground">@{authorProfile?.username || 'user'}</p>
          </div>
        </button>
      </div>

      <button onClick={() => navigate({ to: `/post/${post.id}` })} className="w-full">
        <MediaRenderer media={post.media} />
      </button>

      <div className="p-4 space-y-3">
        <div className="flex items-center gap-4">
          <LikeButton postId={post.id} />
          <button
            onClick={() => navigate({ to: `/post/${post.id}` })}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <MessageCircle className="h-6 w-6" />
          </button>
        </div>

        <div>
          <p className="text-sm">
            <span className="font-semibold mr-2">{authorProfile?.username || 'user'}</span>
            {post.caption}
          </p>
          <button
            onClick={() => navigate({ to: `/post/${post.id}` })}
            className="text-xs text-muted-foreground hover:text-foreground mt-1"
          >
            View comments
          </button>
          <p className="text-xs text-muted-foreground mt-2">
            {formatDistanceToNow(new Date(Number(post.timestamp) / 1000000), { addSuffix: true })}
          </p>
        </div>
      </div>
    </div>
  );
}
