import type { MediaPost } from '../../backend';
import FeedCard from './FeedCard';

interface FeedListProps {
  posts: MediaPost[];
}

export default function FeedList({ posts }: FeedListProps) {
  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <FeedCard key={post.id} post={post} />
      ))}
    </div>
  );
}
