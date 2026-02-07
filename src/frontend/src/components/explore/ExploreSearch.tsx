import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import type { MediaPost, UserProfile } from '../../backend';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search } from 'lucide-react';
import { AspectRatio } from '@/components/ui/aspect-ratio';

interface ExploreSearchProps {
  posts: MediaPost[];
  profiles: UserProfile[];
}

export default function ExploreSearch({ posts, profiles }: ExploreSearchProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const filteredProfiles = profiles.filter(
    (profile) =>
      profile.username.toLowerCase().includes(query.toLowerCase()) ||
      profile.displayName.toLowerCase().includes(query.toLowerCase())
  );

  const filteredPosts = posts.filter((post) =>
    post.caption.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users and posts..."
          className="pl-10"
        />
      </div>

      {query && (
        <>
          {filteredProfiles.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Users</h3>
              <div className="space-y-2">
                {filteredProfiles.map((profile) => (
                  <button
                    key={profile.username}
                    onClick={() => {
                      // We need to find the principal for this profile
                      // For now, we'll navigate using username as a placeholder
                      // In a real app, we'd need to store principal-to-username mapping
                      navigate({ to: `/profile/${profile.username}` });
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
                ))}
              </div>
            </div>
          )}

          {filteredPosts.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Posts</h3>
              <div className="grid grid-cols-3 gap-1">
                {filteredPosts.map((post) => (
                  <button
                    key={post.id}
                    onClick={() => navigate({ to: `/post/${post.id}` })}
                    className="relative overflow-hidden rounded hover:opacity-90 transition-opacity"
                  >
                    <AspectRatio ratio={1}>
                      {post.media.__kind__ === 'photo' ? (
                        <img
                          src={post.media.photo.getDirectURL()}
                          alt={post.caption}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <video
                          src={post.media.video.getDirectURL()}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </AspectRatio>
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredProfiles.length === 0 && filteredPosts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No results found</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
