import { useState } from 'react';
import type { UserProfile } from '../../backend';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock } from 'lucide-react';
import ProfileEditForm from './ProfileEditForm';
import FollowButton from '../social/FollowButton';
import FollowersFollowingDialog from '../social/FollowersFollowingDialog';

interface ProfileHeaderProps {
  profile: UserProfile;
  userId: string;
  isOwnProfile: boolean;
  followersCount: number;
  followingCount: number;
}

export default function ProfileHeader({
  profile,
  userId,
  isOwnProfile,
  followersCount,
  followingCount,
}: ProfileHeaderProps) {
  const [showEdit, setShowEdit] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-20 w-20">
            {profile.avatar && <AvatarImage src={profile.avatar.getDirectURL()} />}
            <AvatarFallback className="text-2xl">{profile.displayName[0]}</AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-bold">{profile.displayName}</h1>
              {!profile.publicAccount && (
                <Badge variant="secondary" className="gap-1">
                  <Lock className="h-3 w-3" />
                  Private
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground mb-3">@{profile.username}</p>

            {isOwnProfile ? (
              <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}>
                Edit Profile
              </Button>
            ) : (
              <FollowButton userId={userId} />
            )}
          </div>
        </div>

        {profile.bio && <p className="text-sm">{profile.bio}</p>}

        <div className="flex gap-6">
          <button
            onClick={() => setShowFollowers(true)}
            className="text-sm hover:underline"
          >
            <span className="font-semibold">{followersCount}</span> followers
          </button>
          <button
            onClick={() => setShowFollowers(true)}
            className="text-sm hover:underline"
          >
            <span className="font-semibold">{followingCount}</span> following
          </button>
        </div>
      </div>

      {showEdit && <ProfileEditForm profile={profile} onClose={() => setShowEdit(false)} />}
      {showFollowers && (
        <FollowersFollowingDialog
          userId={userId}
          onClose={() => setShowFollowers(false)}
        />
      )}
    </>
  );
}
