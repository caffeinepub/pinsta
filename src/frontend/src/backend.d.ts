import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface MediaPost {
    id: string;
    media: MediaType;
    author: Principal;
    timestamp: Time;
    caption: string;
}
export interface Comment {
    id: string;
    content: string;
    author: Principal;
    timestamp: Time;
}
export type MediaType = {
    __kind__: "video";
    video: ExternalBlob;
} | {
    __kind__: "photo";
    photo: ExternalBlob;
};
export interface MessagingData {
    content: string;
    read: boolean;
    recipient: Principal;
    sender: Principal;
    timestamp: Time;
}
export interface UserProfile {
    bio: string;
    publicAccount: boolean;
    username: string;
    displayName: string;
    pinnedPosts: Array<string>;
    avatar?: ExternalBlob;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    commentOnPost(postId: string, content: string): Promise<void>;
    createOrUpdateProfile(username: string, displayName: string, bio: string, avatar: ExternalBlob | null, publicAccount: boolean): Promise<void>;
    createPost(media: MediaType, caption: string): Promise<MediaPost>;
    follow(user: Principal): Promise<void>;
    getAllPublicPosts(): Promise<Array<MediaPost>>;
    getAllUserProfiles(): Promise<Array<UserProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getComments(postId: string): Promise<Array<Comment>>;
    getConversations(): Promise<Array<Principal>>;
    getExplorePage(): Promise<Array<MediaPost>>;
    getFollowersCount(user: Principal): Promise<bigint>;
    getFollowersList(user: Principal): Promise<Array<Principal>>;
    getFollowingList(user: Principal): Promise<Array<Principal>>;
    getMessages(withUser: Principal): Promise<Array<MessagingData>>;
    getPinnedPosts(user: Principal): Promise<Array<MediaPost>>;
    getPost(id: string): Promise<MediaPost>;
    getPostLikes(postId: string): Promise<Array<Principal>>;
    getPostsByUser(author: Principal): Promise<Array<MediaPost>>;
    getProfile(user: Principal): Promise<UserProfile>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isUsernameAvailable(username: string): Promise<boolean>;
    likePost(postId: string): Promise<void>;
    pinPost(postId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(recipient: Principal, content: string): Promise<void>;
    unfollow(user: Principal): Promise<void>;
    unpinPost(postId: string): Promise<void>;
}
