import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, MediaPost, Comment, MediaType, MessagingData } from '../backend';
import { Principal } from '@dfinity/principal';
import { ExternalBlob } from '../backend';

// Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetUserProfile(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile | null>({
    queryKey: ['userProfile', userId],
    queryFn: async () => {
      if (!actor || !userId) return null;
      try {
        return await actor.getUserProfile(Principal.fromText(userId));
      } catch (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useIsUsernameAvailable() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (username: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.isUsernameAvailable(username);
    },
  });
}

// Posts Queries
export function useGetAllPublicPosts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MediaPost[]>({
    queryKey: ['publicPosts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPublicPosts();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetPost(postId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MediaPost | null>({
    queryKey: ['post', postId],
    queryFn: async () => {
      if (!actor || !postId) return null;
      try {
        return await actor.getPost(postId);
      } catch (error) {
        console.error('Error fetching post:', error);
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!postId,
  });
}

export function useGetPostsByUser(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MediaPost[]>({
    queryKey: ['userPosts', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      try {
        return await actor.getPostsByUser(Principal.fromText(userId));
      } catch (error) {
        console.error('Error fetching user posts:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ media, caption }: { media: MediaType; caption: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPost(media, caption);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publicPosts'] });
      queryClient.invalidateQueries({ queryKey: ['userPosts'] });
      queryClient.invalidateQueries({ queryKey: ['explorePosts'] });
    },
  });
}

// Engagement Queries
export function useGetPostLikes(postId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ['postLikes', postId],
    queryFn: async () => {
      if (!actor || !postId) return [];
      try {
        return await actor.getPostLikes(postId);
      } catch (error) {
        console.error('Error fetching post likes:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!postId,
  });
}

export function useLikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.likePost(postId);
    },
    onSuccess: (_, postId) => {
      queryClient.invalidateQueries({ queryKey: ['postLikes', postId] });
    },
  });
}

export function useGetComments(postId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Comment[]>({
    queryKey: ['comments', postId],
    queryFn: async () => {
      if (!actor || !postId) return [];
      try {
        return await actor.getComments(postId);
      } catch (error) {
        console.error('Error fetching comments:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!postId,
  });
}

export function useCommentOnPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.commentOnPost(postId, content);
    },
    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
    },
  });
}

// Social Graph Queries
export function useFollow() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.follow(Principal.fromText(userId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['followersCount'] });
      queryClient.invalidateQueries({ queryKey: ['followersList'] });
      queryClient.invalidateQueries({ queryKey: ['followingList'] });
    },
  });
}

export function useUnfollow() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.unfollow(Principal.fromText(userId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['followersCount'] });
      queryClient.invalidateQueries({ queryKey: ['followersList'] });
      queryClient.invalidateQueries({ queryKey: ['followingList'] });
    },
  });
}

export function useGetFollowersCount(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<number>({
    queryKey: ['followersCount', userId],
    queryFn: async () => {
      if (!actor || !userId) return 0;
      try {
        const count = await actor.getFollowersCount(Principal.fromText(userId));
        return Number(count);
      } catch (error) {
        console.error('Error fetching followers count:', error);
        return 0;
      }
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useGetFollowersList(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ['followersList', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      try {
        return await actor.getFollowersList(Principal.fromText(userId));
      } catch (error) {
        console.error('Error fetching followers list:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useGetFollowingList(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ['followingList', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      try {
        return await actor.getFollowingList(Principal.fromText(userId));
      } catch (error) {
        console.error('Error fetching following list:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

// Pinning Queries
export function useGetPinnedPosts(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MediaPost[]>({
    queryKey: ['pinnedPosts', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      try {
        return await actor.getPinnedPosts(Principal.fromText(userId));
      } catch (error) {
        console.error('Error fetching pinned posts:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function usePinPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.pinPost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pinnedPosts'] });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useUnpinPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.unpinPost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pinnedPosts'] });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Explore Queries
export function useGetExplorePosts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MediaPost[]>({
    queryKey: ['explorePosts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getExplorePage();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllUserProfiles() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile[]>({
    queryKey: ['allUserProfiles'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUserProfiles();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Messaging Queries
export function useGetConversations() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ['conversations'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getConversations();
      } catch (error) {
        console.error('Error fetching conversations:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetMessages(userId: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<MessagingData[]>({
    queryKey: ['messages', userId],
    queryFn: async () => {
      if (!actor || !userId) return [];
      try {
        return await actor.getMessages(Principal.fromText(userId));
      } catch (error) {
        console.error('Error fetching messages:', error);
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!userId,
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ recipient, content }: { recipient: string; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.sendMessage(Principal.fromText(recipient), content);
    },
    onSuccess: (_, { recipient }) => {
      queryClient.invalidateQueries({ queryKey: ['messages', recipient] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}
