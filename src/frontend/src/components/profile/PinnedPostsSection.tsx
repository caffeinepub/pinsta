import { useNavigate } from '@tanstack/react-router';
import type { MediaPost } from '../../backend';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Pin } from 'lucide-react';

interface PinnedPostsSectionProps {
  posts: MediaPost[];
}

export default function PinnedPostsSection({ posts }: PinnedPostsSectionProps) {
  const navigate = useNavigate();

  if (posts.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Pin className="h-4 w-4" />
        <h2 className="text-lg font-semibold">Pinned</h2>
      </div>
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
            <div className="absolute top-2 right-2 bg-background/80 p-1 rounded">
              <Pin className="h-3 w-3" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
