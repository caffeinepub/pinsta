import type { MediaType } from '../../backend';
import { AspectRatio } from '@/components/ui/aspect-ratio';

interface MediaRendererProps {
  media: MediaType;
}

export default function MediaRenderer({ media }: MediaRendererProps) {
  if (media.__kind__ === 'photo') {
    return (
      <AspectRatio ratio={1}>
        <img
          src={media.photo.getDirectURL()}
          alt="Post media"
          className="h-full w-full object-cover"
        />
      </AspectRatio>
    );
  }

  return (
    <AspectRatio ratio={9 / 16}>
      <video
        src={media.video.getDirectURL()}
        controls
        className="h-full w-full object-cover"
      />
    </AspectRatio>
  );
}
