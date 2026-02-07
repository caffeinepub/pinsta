import { useState } from 'react';
import { useGetFollowersList, useGetFollowingList, useGetUserProfile } from '../../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useNavigate } from '@tanstack/react-router';

interface FollowersFollowingDialogProps {
  userId: string;
  onClose: () => void;
}

export default function FollowersFollowingDialog({ userId, onClose }: FollowersFollowingDialogProps) {
  const { data: followers = [] } = useGetFollowersList(userId);
  const { data: following = [] } = useGetFollowingList(userId);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connections</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="followers">
          <TabsList className="w-full">
            <TabsTrigger value="followers" className="flex-1">
              Followers ({followers.length})
            </TabsTrigger>
            <TabsTrigger value="following" className="flex-1">
              Following ({following.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="followers" className="space-y-2 max-h-96 overflow-y-auto">
            {followers.map((principal) => (
              <UserListItem key={principal.toString()} userId={principal.toString()} onClose={onClose} />
            ))}
          </TabsContent>

          <TabsContent value="following" className="space-y-2 max-h-96 overflow-y-auto">
            {following.map((principal) => (
              <UserListItem key={principal.toString()} userId={principal.toString()} onClose={onClose} />
            ))}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function UserListItem({ userId, onClose }: { userId: string; onClose: () => void }) {
  const navigate = useNavigate();
  const { data: profile } = useGetUserProfile(userId);

  if (!profile) return null;

  return (
    <button
      onClick={() => {
        navigate({ to: `/profile/${userId}` });
        onClose();
      }}
      className="flex items-center gap-3 w-full p-2 hover:bg-muted rounded-lg transition-colors"
    >
      <Avatar className="h-10 w-10">
        {profile.avatar && <AvatarImage src={profile.avatar.getDirectURL()} />}
        <AvatarFallback>{profile.displayName[0]}</AvatarFallback>
      </Avatar>
      <div className="text-left">
        <p className="font-semibold text-sm">{profile.displayName}</p>
        <p className="text-xs text-muted-foreground">@{profile.username}</p>
      </div>
    </button>
  );
}
