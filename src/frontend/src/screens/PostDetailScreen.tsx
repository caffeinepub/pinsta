import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetPost, useGetUserProfile } from '../hooks/useQueries';
import MediaRenderer from '../components/media/MediaRenderer';
import LikeButton from '../components/posts/LikeButton';
import CommentsPanel from '../components/comments/CommentsPanel';
import PinButton from '../components/posts/PinButton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function PostDetailScreen() {
  const { postId } = useParams({ from: '/post/$postId' });
  const navigate = useNavigate();
  const { data: post, isLoading } = useGetPost(postId);
  const { data: authorProfile } = useGetUserProfile(post?.author.toString());

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Post not found</p>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 py-6">
      <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/' })} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="bg-card rounded-lg overflow-hidden border">
        <div className="flex items-center justify-between p-4 border-b">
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
          <PinButton postId={post.id} authorId={post.author.toString()} />
        </div>

        <MediaRenderer media={post.media} />

        <div className="p-4 space-y-4">
          <div className="flex items-center gap-4">
            <LikeButton postId={post.id} />
          </div>

          <div>
            <p className="text-sm">
              <span className="font-semibold mr-2">{authorProfile?.username || 'user'}</span>
              {post.caption}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {formatDistanceToNow(new Date(Number(post.timestamp) / 1000000), { addSuffix: true })}
            </p>
          </div>

          <CommentsPanel postId={post.id} />
        </div>
      </div>
    </div>
  );
}
