import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageCircle, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow';
  postId?: string;
  timestamp: bigint;
  read: boolean;
}

interface NotificationsListProps {
  notifications: Notification[];
}

export default function NotificationsList({ notifications }: NotificationsListProps) {
  if (notifications.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No notifications yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={cn(
            'flex items-start gap-3 p-4 rounded-lg border transition-colors',
            !notification.read && 'bg-accent/10'
          )}
        >
          <div className="mt-1">
            {notification.type === 'like' && <Heart className="h-5 w-5 text-primary" />}
            {notification.type === 'comment' && <MessageCircle className="h-5 w-5 text-primary" />}
            {notification.type === 'follow' && <UserPlus className="h-5 w-5 text-primary" />}
          </div>
          <div className="flex-1">
            <p className="text-sm">
              {notification.type === 'like' && 'Someone liked your post'}
              {notification.type === 'comment' && 'Someone commented on your post'}
              {notification.type === 'follow' && 'Someone started following you'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {formatDistanceToNow(new Date(Number(notification.timestamp) / 1000000), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
