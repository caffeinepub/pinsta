import { useGetConversations, useGetAllUserProfiles } from '../hooks/useQueries';
import InboxList from '../components/messages/InboxList';

export default function MessagesScreen() {
  const { data: conversations = [], isLoading } = useGetConversations();
  const { data: profiles = [] } = useGetAllUserProfiles();

  return (
    <div className="container max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No conversations yet</p>
        </div>
      ) : (
        <InboxList conversations={conversations} profiles={profiles} />
      )}
    </div>
  );
}
