import { useState } from 'react';
import { useGetAllPublicPosts } from '../hooks/useQueries';
import FeedList from '../components/feed/FeedList';
import CreatePostDialog from '../components/posts/CreatePostDialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function HomeFeedScreen() {
  const { data: posts = [], isLoading } = useGetAllPublicPosts();
  const [showCreatePost, setShowCreatePost] = useState(false);

  // Sort posts by timestamp (newest first)
  const sortedPosts = [...posts].sort((a, b) => Number(b.timestamp - a.timestamp));

  return (
    <div className="container max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Feed</h1>
        <Button onClick={() => setShowCreatePost(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          New Post
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-96 bg-muted rounded-lg" />
            </div>
          ))}
        </div>
      ) : sortedPosts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No posts yet. Be the first to share!</p>
          <Button onClick={() => setShowCreatePost(true)}>Create Post</Button>
        </div>
      ) : (
        <FeedList posts={sortedPosts} />
      )}

      {showCreatePost && <CreatePostDialog onClose={() => setShowCreatePost(false)} />}
    </div>
  );
}
