import { useGetPostLikes, useLikePost } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LikeButtonProps {
  postId: string;
}

export default function LikeButton({ postId }: LikeButtonProps) {
  const { identity } = useInternetIdentity();
  const { data: likes = [] } = useGetPostLikes(postId);
  const likePost = useLikePost();

  const currentUserPrincipal = identity?.getPrincipal().toString();
  const isLiked = likes.some((like) => like.toString() === currentUserPrincipal);

  const handleLike = async () => {
    try {
      await likePost.mutateAsync(postId);
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={likePost.isPending}
      className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
    >
      <Heart className={cn('h-6 w-6', isLiked && 'fill-primary text-primary')} />
      <span className="text-sm font-medium">{likes.length}</span>
    </button>
  );
}
