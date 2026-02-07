import { useState, useRef, useEffect } from 'react';
import type { MessagingData } from '../../backend';
import { useSendMessage } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ConversationThreadProps {
  userId: string;
  messages: MessagingData[];
}

export default function ConversationThread({ userId, messages }: ConversationThreadProps) {
  const [newMessage, setNewMessage] = useState('');
  const { identity } = useInternetIdentity();
  const sendMessage = useSendMessage();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentUserPrincipal = identity?.getPrincipal().toString();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await sendMessage.mutateAsync({ recipient: userId, content: newMessage });
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => {
          const isOwnMessage = message.sender.toString() === currentUserPrincipal;
          return (
            <div
              key={index}
              className={cn('flex', isOwnMessage ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[70%] rounded-2xl px-4 py-2',
                  isOwnMessage ? 'bg-primary text-primary-foreground' : 'bg-muted'
                )}
              >
                <p className="text-sm">{message.content}</p>
                <p className={cn('text-xs mt-1', isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                  {formatDistanceToNow(new Date(Number(message.timestamp) / 1000000), { addSuffix: true })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t p-4">
        <div className="container max-w-2xl mx-auto flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button type="submit" disabled={sendMessage.isPending || !newMessage.trim()}>
            Send
          </Button>
        </div>
      </form>
    </div>
  );
}
