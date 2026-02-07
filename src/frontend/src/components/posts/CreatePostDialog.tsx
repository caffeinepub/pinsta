import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useCreatePost } from '../../hooks/useQueries';
import { toast } from 'sonner';
import { Image, Video, X } from 'lucide-react';
import { ExternalBlob } from '../../backend';
import type { MediaType } from '../../backend';

interface CreatePostDialogProps {
  onClose: () => void;
}

export default function CreatePostDialog({ onClose }: CreatePostDialogProps) {
  const [caption, setCaption] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'photo' | 'video' | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const createPost = useCreatePost();

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'video') => {
    const file = e.target.files?.[0];
    if (file) {
      const maxSize = type === 'photo' ? 10 : 50; // MB
      if (file.size > maxSize * 1024 * 1024) {
        toast.error(`${type === 'photo' ? 'Image' : 'Video'} must be less than ${maxSize}MB`);
        return;
      }
      setMediaFile(file);
      setMediaType(type);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mediaFile || !mediaType) {
      toast.error('Please select a photo or video');
      return;
    }

    if (!caption.trim()) {
      toast.error('Please add a caption');
      return;
    }

    try {
      const arrayBuffer = await mediaFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      const media: MediaType = mediaType === 'photo'
        ? { __kind__: 'photo', photo: blob }
        : { __kind__: 'video', video: blob };

      await createPost.mutateAsync({ media, caption });
      toast.success('Post created successfully!');
      onClose();
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Failed to create post');
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Post</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mediaPreview ? (
            <div className="relative">
              {mediaType === 'photo' ? (
                <img src={mediaPreview} alt="Preview" className="w-full rounded-lg" />
              ) : (
                <video src={mediaPreview} controls className="w-full rounded-lg" />
              )}
              <button
                type="button"
                onClick={() => {
                  setMediaFile(null);
                  setMediaPreview(null);
                  setMediaType(null);
                }}
                className="absolute top-2 right-2 p-2 bg-background/80 rounded-full hover:bg-background"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors">
                <Image className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Add Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleMediaChange(e, 'photo')}
                  className="hidden"
                />
              </label>
              <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors">
                <Video className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Add Video</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleMediaChange(e, 'video')}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="text-center text-sm text-muted-foreground">
              Uploading: {uploadProgress}%
            </div>
          )}

          <Textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            rows={3}
          />

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={createPost.isPending || !mediaFile} className="flex-1">
              {createPost.isPending ? 'Posting...' : 'Post'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
