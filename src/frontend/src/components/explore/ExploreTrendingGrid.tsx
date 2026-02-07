import { useNavigate } from '@tanstack/react-router';
import type { MediaPost } from '../../backend';
import { AspectRatio } from '@/components/ui/aspect-ratio';

interface ExploreTrendingGridProps {
  posts: MediaPost[];
}

export default function ExploreTrendingGrid({ posts }: ExploreTrendingGridProps) {
  const navigate = useNavigate();

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No trending posts yet</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-1">
      {posts.map((post) => (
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
  );
}
