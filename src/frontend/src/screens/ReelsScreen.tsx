import { useGetAllPublicPosts } from '../hooks/useQueries';
import ReelsViewer from '../components/reels/ReelsViewer';

export default function ReelsScreen() {
  const { data: posts = [], isLoading } = useGetAllPublicPosts();

  // Filter only video posts
  const videoPosts = posts.filter((post) => post.media.__kind__ === 'video');

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (videoPosts.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">No videos available yet</p>
      </div>
    );
  }

  return <ReelsViewer posts={videoPosts} />;
}
