import { useParams } from '@tanstack/react-router';
import { useGetUserProfile, useGetPostsByUser, useGetPinnedPosts, useGetFollowersCount, useGetFollowingList } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import ProfileHeader from '../components/profile/ProfileHeader';
import PinnedPostsSection from '../components/profile/PinnedPostsSection';
import { useNavigate } from '@tanstack/react-router';
import { AspectRatio } from '@/components/ui/aspect-ratio';

export default function ProfileScreen() {
  const { userId } = useParams({ from: '/profile/$userId' });
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();

  const { data: profile, isLoading: profileLoading } = useGetUserProfile(userId);
  const { data: posts = [], isLoading: postsLoading } = useGetPostsByUser(userId);
  const { data: pinnedPosts = [] } = useGetPinnedPosts(userId);
  const { data: followersCount = 0 } = useGetFollowersCount(userId);
  const { data: followingList = [] } = useGetFollowingList(userId);

  const isOwnProfile = identity?.getPrincipal().toString() === userId;

  if (profileLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Profile not found</p>
      </div>
    );
  }

  const sortedPosts = [...posts].sort((a, b) => Number(b.timestamp - a.timestamp));

  return (
    <div className="container max-w-4xl mx-auto px-4 py-6">
      <ProfileHeader
        profile={profile}
        userId={userId}
        isOwnProfile={isOwnProfile}
        followersCount={followersCount}
        followingCount={followingList.length}
      />

      {pinnedPosts.length > 0 && (
        <div className="mt-8">
          <PinnedPostsSection posts={pinnedPosts} />
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Posts</h2>
        {postsLoading ? (
          <div className="grid grid-cols-3 gap-1">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-square bg-muted animate-pulse rounded" />
            ))}
          </div>
        ) : sortedPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No posts yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {sortedPosts.map((post) => (
              <button
                key={post.id}
                onClick={() => navigate({ to: `/post/${post.id}` })}
                className="relative overflow-hidden rounded hover:opacity-90 transition-opacity"
              >
                <AspectRatio ratio={1}>
                  {post.media.__kind__ === 'photo' ? (
                    <img
                      src={post.media.photo.getDirectURL()}
                      alt={post.caption}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <video
                      src={post.media.video.getDirectURL()}
                      className="h-full w-full object-cover"
                    />
                  )}
                </AspectRatio>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
