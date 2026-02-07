import { useState } from 'react';
import { useGetComments, useCommentOnPost, useGetUserProfile } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

interface CommentsPanelProps {
  postId: string;
}

export default function CommentsPanel({ postId }: CommentsPanelProps) {
  const [newComment, setNewComment] = useState('');
  const { data: comments = [] } = useGetComments(postId);
  const commentOnPost = useCommentOnPost();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await commentOnPost.mutateAsync({ postId, content: newComment });
      setNewComment('');
      toast.success('Comment added');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  const sortedComments = [...comments].sort((a, b) => Number(b.timestamp - a.timestamp));

  return (
    <div className="space-y-4 border-t pt-4">
      <h3 className="font-semibold">Comments</h3>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1"
        />
        <Button type="submit" disabled={commentOnPost.isPending || !newComment.trim()}>
          Post
        </Button>
      </form>

      <div className="space-y-4">
        {sortedComments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </div>
    </div>
  );
}

function CommentItem({ comment }: { comment: any }) {
  const { data: authorProfile } = useGetUserProfile(comment.author.toString());

  return (
    <div className="flex gap-3">
      <Avatar className="h-8 w-8">
        {authorProfile?.avatar && <AvatarImage src={authorProfile.avatar.getDirectURL()} />}
        <AvatarFallback>{authorProfile?.displayName?.[0] || 'U'}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <p className="text-sm">
          <span className="font-semibold mr-2">{authorProfile?.username || 'user'}</span>
          {comment.content}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {formatDistanceToNow(new Date(Number(comment.timestamp) / 1000000), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}
