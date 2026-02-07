import { useFollow, useUnfollow, useGetFollowingList } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface FollowButtonProps {
  userId: string;
}

export default function FollowButton({ userId }: FollowButtonProps) {
  const { identity } = useInternetIdentity();
  const { data: followingList = [] } = useGetFollowingList(identity?.getPrincipal().toString());
  const follow = useFollow();
  const unfollow = useUnfollow();

  const isFollowing = followingList.some((principal) => principal.toString() === userId);

  const handleToggleFollow = async () => {
    try {
      if (isFollowing) {
        await unfollow.mutateAsync(userId);
        toast.success('Unfollowed');
      } else {
        await follow.mutateAsync(userId);
        toast.success('Following');
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
      toast.error('Failed to update follow status');
    }
  };

  return (
    <Button
      variant={isFollowing ? 'outline' : 'default'}
      size="sm"
      onClick={handleToggleFollow}
      disabled={follow.isPending || unfollow.isPending}
    >
      {isFollowing ? 'Unfollow' : 'Follow'}
    </Button>
  );
}
