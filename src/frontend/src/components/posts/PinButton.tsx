import { useGetPinnedPosts, usePinPost, useUnpinPost } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Pin } from 'lucide-react';
import { toast } from 'sonner';

interface PinButtonProps {
  postId: string;
  authorId: string;
}

export default function PinButton({ postId, authorId }: PinButtonProps) {
  const { identity } = useInternetIdentity();
  const { data: pinnedPosts = [] } = useGetPinnedPosts(identity?.getPrincipal().toString());
  const pinPost = usePinPost();
  const unpinPost = useUnpinPost();

  const currentUserPrincipal = identity?.getPrincipal().toString();
  const isOwnPost = currentUserPrincipal === authorId;
  const isPinned = pinnedPosts.some((post) => post.id === postId);

  if (!isOwnPost) return null;

  const handleTogglePin = async () => {
    try {
      if (isPinned) {
        await unpinPost.mutateAsync(postId);
        toast.success('Post unpinned');
      } else {
        await pinPost.mutateAsync(postId);
        toast.success('Post pinned to profile');
      }
    } catch (error) {
      console.error('Error toggling pin:', error);
      toast.error('Failed to update pin status');
    }
  };

  return (
    <Button
      variant={isPinned ? 'default' : 'outline'}
      size="sm"
      onClick={handleTogglePin}
      disabled={pinPost.isPending || unpinPost.isPending}
    >
      <Pin className="h-4 w-4 mr-2" />
      {isPinned ? 'Unpin' : 'Pin'}
    </Button>
  );
}
