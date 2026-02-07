import { useGetAllPublicPosts, useGetCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import NotificationsList from '../components/notifications/NotificationsList';

export default function NotificationsScreen() {
  const { identity } = useInternetIdentity();
  const { data: posts = [] } = useGetAllPublicPosts();
  const { data: profile } = useGetCallerUserProfile();

  // Generate mock notifications based on posts (in a real app, backend would track these)
  const notifications = posts
    .filter((post) => post.author.toString() === identity?.getPrincipal().toString())
    .slice(0, 10)
    .map((post, index) => {
      const notifType = index % 3 === 0 ? 'like' : index % 3 === 1 ? 'comment' : 'follow';
      return {
        id: `notif-${index}`,
        type: notifType as 'like' | 'comment' | 'follow',
        postId: post.id,
        timestamp: post.timestamp,
        read: index > 2,
      };
    });

  return (
    <div className="container max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Notifications</h1>
      <NotificationsList notifications={notifications} />
    </div>
  );
}
