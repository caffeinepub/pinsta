import { useState, useRef, useEffect } from 'react';
import type { MediaPost } from '../../backend';
import LikeButton from '../posts/LikeButton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useGetUserProfile } from '../../hooks/useQueries';
import { useNavigate } from '@tanstack/react-router';
import { Volume2, VolumeX, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ReelsViewerProps {
  posts: MediaPost[];
}

export default function ReelsViewer({ posts }: ReelsViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();

  const currentPost = posts[currentIndex];

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play();
    }
  }, [currentIndex]);

  const handleScroll = (e: React.WheelEvent) => {
    if (e.deltaY > 0 && currentIndex < posts.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else if (e.deltaY < 0 && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (!currentPost || currentPost.media.__kind__ !== 'video') return null;

  return (
    <div
      className="relative h-full bg-black overflow-hidden"
      onWheel={handleScroll}
    >
      <video
        ref={videoRef}
        src={currentPost.media.video.getDirectURL()}
        className="h-full w-full object-contain"
        loop
        muted={isMuted}
        playsInline
      />

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent pointer-events-auto">
          <ReelInfo post={currentPost} />
        </div>

        <div className="absolute right-4 bottom-20 flex flex-col gap-4 pointer-events-auto">
          <LikeButton postId={currentPost.id} />
          <button
            onClick={() => navigate({ to: `/post/${currentPost.id}` })}
            className="flex flex-col items-center text-white"
          >
            <MessageCircle className="h-7 w-7" />
          </button>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="flex flex-col items-center text-white"
          >
            {isMuted ? <VolumeX className="h-7 w-7" /> : <Volume2 className="h-7 w-7" />}
          </button>
        </div>
      </div>
    </div>
  );
}

function ReelInfo({ post }: { post: MediaPost }) {
  const navigate = useNavigate();
  const { data: authorProfile } = useGetUserProfile(post.author.toString());

  return (
    <div className="text-white space-y-2">
      <button
        onClick={() => navigate({ to: `/profile/${post.author.toString()}` })}
        className="flex items-center gap-3"
      >
        <Avatar className="h-10 w-10 border-2 border-white">
          {authorProfile?.avatar && <AvatarImage src={authorProfile.avatar.getDirectURL()} />}
          <AvatarFallback>{authorProfile?.displayName?.[0] || 'U'}</AvatarFallback>
        </Avatar>
        <div className="text-left">
          <p className="font-semibold text-sm">{authorProfile?.displayName || 'User'}</p>
          <p className="text-xs opacity-80">@{authorProfile?.username || 'user'}</p>
        </div>
      </button>
      <p className="text-sm">{post.caption}</p>
    </div>
  );
}
