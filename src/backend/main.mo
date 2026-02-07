import Array "mo:core/Array";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import List "mo:core/List";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public type MediaType = {
    #photo : Storage.ExternalBlob;
    #video : Storage.ExternalBlob;
  };

  public type MediaPost = {
    id : Text;
    author : Principal;
    media : MediaType;
    caption : Text;
    timestamp : Time.Time;
  };

  type PostData = {
    post : MediaPost;
    likes : Set.Set<Principal>;
    comments : List.List<Comment>;
  };

  public type Comment = {
    id : Text;
    author : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  type MessagingData = {
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Time.Time;
    read : Bool;
  };

  module MessagingData {
    public func compareByTimestamp(a : MessagingData, b : MessagingData) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  // Profile Management
  type InternalUserProfile = {
    username : Text;
    displayName : Text;
    bio : Text;
    avatar : ?Storage.ExternalBlob;
    publicAccount : Bool;
    pinnedPosts : List.List<Text>;
  };

  public type UserProfile = {
    username : Text;
    displayName : Text;
    bio : Text;
    avatar : ?Storage.ExternalBlob;
    publicAccount : Bool;
    pinnedPosts : [Text];
  };

  module UserProfile {
    public func compareByUsername(a : UserProfile, b : UserProfile) : Order.Order {
      Text.compare(a.username, b.username);
    };
  };

  let posts = Map.empty<Text, PostData>();
  let profiles = Map.empty<Principal, InternalUserProfile>();
  let followers = Map.empty<Principal, Set.Set<Principal>>();
  let following = Map.empty<Principal, Set.Set<Principal>>();
  let messages = Map.empty<Principal, List.List<MessagingData>>();

  // Posts
  public type Post = {
    id : Text;
    author : Principal;
    media : MediaType;
    caption : Text;
    timestamp : Time.Time;
  };

  module Post {
    public func compareByTimestamp(a : Post, b : Post) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  // Actor methods ------------------------------------------------

  // Helper functions for authorization
  func isFollowing(follower : Principal, followee : Principal) : Bool {
    let followingSet = getFollowing(follower);
    followingSet.contains(followee);
  };

  func canViewProfile(viewer : Principal, profileOwner : Principal) : Bool {
    if (viewer == profileOwner) {
      return true;
    };

    switch (profiles.get(profileOwner)) {
      case (null) { false };
      case (?profile) {
        if (profile.publicAccount) {
          true;
        } else {
          isFollowing(viewer, profileOwner);
        };
      };
    };
  };

  func canViewPost(viewer : Principal, postAuthor : Principal) : Bool {
    if (viewer == postAuthor) {
      return true;
    };

    switch (profiles.get(postAuthor)) {
      case (null) { true }; // If no profile, treat as public
      case (?profile) {
        if (profile.publicAccount) {
          true;
        } else {
          isFollowing(viewer, postAuthor);
        };
      };
    };
  };

  func toImmutableUserProfile(profile : InternalUserProfile) : UserProfile {
    {
      username = profile.username;
      displayName = profile.displayName;
      bio = profile.bio;
      avatar = profile.avatar;
      publicAccount = profile.publicAccount;
      pinnedPosts = profile.pinnedPosts.toArray();
    };
  };

  // Username Availability - Public, no auth required
  public query func isUsernameAvailable(username : Text) : async Bool {
    let searchUsername = username;
    for ((_, profile) in profiles.entries()) {
      if (profile.username == searchUsername) {
        return false;
      };
    };
    true;
  };

  // Profile functions
  public shared ({ caller }) func createOrUpdateProfile(username : Text, displayName : Text, bio : Text, avatar : ?Storage.ExternalBlob, publicAccount : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage profiles.");
    };

    let searchUsername = username;

    // Check if username is taken by someone else
    for ((principal, profile) in profiles.entries()) {
      if (profile.username == searchUsername and principal != caller) {
        Runtime.trap("Username already taken. Must be unique.");
      };
    };

    // Preserve pinned posts if updating existing profile
    let existingPinnedPosts = switch (profiles.get(caller)) {
      case (null) { List.empty<Text>() };
      case (?existingProfile) { existingProfile.pinnedPosts };
    };

    let profile = {
      username = searchUsername;
      displayName;
      bio;
      avatar;
      publicAccount;
      pinnedPosts = existingPinnedPosts;
    };

    profiles.add(caller, profile);
  };

  public query ({ caller }) func getProfile(user : Principal) : async UserProfile {
    if (not canViewProfile(caller, user)) {
      Runtime.trap("Unauthorized: Cannot view private profile");
    };

    switch (profiles.get(user)) {
      case (null) {
        Runtime.trap("User profile does not exist");
      };
      case (?profile) { toImmutableUserProfile(profile) };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    switch (profiles.get(caller)) {
      case (?profile) { ?toImmutableUserProfile(profile) };
      case (null) { null };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    // Check if username is taken by someone else
    let searchUsername = profile.username;
    for ((principal, existingProfile) in profiles.entries()) {
      if (existingProfile.username == searchUsername and principal != caller) {
        Runtime.trap("Username already taken. Must be unique.");
      };
    };

    let internalProfile = {
      username = profile.username;
      displayName = profile.displayName;
      bio = profile.bio;
      avatar = profile.avatar;
      publicAccount = profile.publicAccount;
      pinnedPosts = List.fromArray(profile.pinnedPosts);
    };

    profiles.add(caller, internalProfile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      if (not canViewProfile(caller, user)) {
        Runtime.trap("Unauthorized: Cannot view private profile");
      };
    };
    switch (profiles.get(user)) {
      case (?profile) { ?toImmutableUserProfile(profile) };
      case (null) { null };
    };
  };

  public query ({ caller }) func getAllUserProfiles() : async [UserProfile] {
    let viewableProfiles = profiles.values().toArray().filter(
      func(profile) : Bool {
        profile.publicAccount or isFollowing(caller, Principal.fromText(profile.username));
      }
    ).map(toImmutableUserProfile);

    viewableProfiles.sort(UserProfile.compareByUsername);
  };

  // Posts
  public shared ({ caller }) func createPost(media : MediaType, caption : Text) : async MediaPost {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let id = caption # "_" # caller.toText() # Int.toText(Time.now());
    let mediaPost : MediaPost = {
      id;
      author = caller;
      media;
      caption;
      timestamp = Time.now();
    };

    let postData : PostData = {
      post = mediaPost;
      likes = Set.empty<Principal>();
      comments = List.empty<Comment>();
    };

    posts.add(id, postData);
    mediaPost;
  };

  public query ({ caller }) func getPost(id : Text) : async MediaPost {
    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post not found") };
      case (?postData) {
        if (not canViewPost(caller, postData.post.author)) {
          Runtime.trap("Unauthorized: Cannot view private post");
        };
        postData.post;
      };
    };
  };

  public query ({ caller }) func getPostsByUser(author : Principal) : async [MediaPost] {
    if (not canViewProfile(caller, author)) {
      Runtime.trap("Unauthorized: Cannot view private user's posts");
    };

    let withAuthor = posts.values().toArray().map(
      func(postData) { postData.post }
    ).filter(func(post) { post.author == author });

    withAuthor;
  };

  public query ({ caller }) func getAllPublicPosts() : async [MediaPost] {
    let viewablePosts = posts.values().toArray().filter(
      func(postData) : Bool {
        canViewPost(caller, postData.post.author);
      }
    ).map(func(postData) { postData.post });

    viewablePosts;
  };

  // Likes
  public shared ({ caller }) func likePost(postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can interact with posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?postData) {
        if (not canViewPost(caller, postData.post.author)) {
          Runtime.trap("Unauthorized: Cannot interact with private post");
        };

        postData.likes.add(caller);
        posts.add(postId, postData);
      };
    };
  };

  public query ({ caller }) func getPostLikes(postId : Text) : async [Principal] {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?postData) {
        if (not canViewPost(caller, postData.post.author)) {
          Runtime.trap("Unauthorized: Cannot view private post likes");
        };
        postData.likes.toArray();
      };
    };
  };

  // Comments
  public shared ({ caller }) func commentOnPost(postId : Text, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can comment");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?postData) {
        if (not canViewPost(caller, postData.post.author)) {
          Runtime.trap("Unauthorized: Cannot comment on private post");
        };

        let newComment : Comment = {
          id = postId # Int.toText(Time.now());
          author = caller;
          content;
          timestamp = Time.now();
        };

        postData.comments.add(newComment);
        posts.add(postId, postData);
      };
    };
  };

  public query ({ caller }) func getComments(postId : Text) : async [Comment] {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?postData) {
        if (not canViewPost(caller, postData.post.author)) {
          Runtime.trap("Unauthorized: Cannot view private post comments");
        };
        postData.comments.toArray();
      };
    };
  };

  // Followers Data Structure Functions
  func getFollowers(principal : Principal) : Set.Set<Principal> {
    switch (followers.get(principal)) {
      case (null) { Set.empty<Principal>() };
      case (?followers) { followers };
    };
  };

  func setFollowers(principal : Principal, followersList : Set.Set<Principal>) {
    followers.add(principal, followersList);
  };

  // Following Data Structure Functions
  func getFollowing(principal : Principal) : Set.Set<Principal> {
    switch (following.get(principal)) {
      case (null) { Set.empty<Principal>() };
      case (?following) { following };
    };
  };

  func setFollowing(principal : Principal, followingList : Set.Set<Principal>) {
    following.add(principal, followingList);
  };

  // Social Graph
  public shared ({ caller }) func follow(user : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can follow others");
    };

    if (caller == user) {
      Runtime.trap("Cannot follow yourself");
    };

    // Update followers list for target user
    let targetFollowers = getFollowers(user);
    targetFollowers.add(caller);
    setFollowers(user, targetFollowers);

    // Update following list for the calling user
    let yourFollowing = getFollowing(caller);
    yourFollowing.add(user);
    setFollowing(caller, yourFollowing);
  };

  public shared ({ caller }) func unfollow(user : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow others");
    };

    if (caller == user) {
      Runtime.trap("Cannot unfollow yourself");
    };

    // Update followers list for target user
    let targetFollowers = getFollowers(user);
    targetFollowers.remove(caller);
    setFollowers(user, targetFollowers);

    // Update following list for the calling user
    let yourFollowing = getFollowing(caller);
    yourFollowing.remove(user);
    setFollowing(caller, yourFollowing);
  };

  public query ({ caller }) func getFollowersCount(user : Principal) : async Nat {
    getFollowers(user).size();
  };

  public query ({ caller }) func getFollowersList(user : Principal) : async [Principal] {
    if (not canViewProfile(caller, user)) {
      Runtime.trap("Unauthorized: Cannot view private user's followers");
    };
    getFollowers(user).toArray();
  };

  public query ({ caller }) func getFollowingList(user : Principal) : async [Principal] {
    if (not canViewProfile(caller, user)) {
      Runtime.trap("Unauthorized: Cannot view private user's following");
    };
    getFollowing(user).toArray();
  };

  // Pinning posts
  public shared ({ caller }) func pinPost(postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can pin posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?postData) {
        if (postData.post.author != caller) {
          Runtime.trap("Unauthorized: Can only pin your own posts");
        };

        switch (profiles.get(caller)) {
          case (null) { Runtime.trap("Profile not found") };
          case (?profile) {
            if (not profile.pinnedPosts.contains(postId)) {
              profile.pinnedPosts.add(postId);
              profiles.add(caller, profile);
            };
          };
        };
      };
    };
  };

  public shared ({ caller }) func unpinPost(postId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unpin posts");
    };

    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) {
        profiles.add(caller, profile);
      };
    };
  };

  public query ({ caller }) func getPinnedPosts(user : Principal) : async [MediaPost] {
    if (not canViewProfile(caller, user)) {
      Runtime.trap("Unauthorized: Cannot view private user's pinned posts");
    };

    switch (profiles.get(user)) {
      case (null) { [] };
      case (?profile) {
        let pinnedPostIds = profile.pinnedPosts.toArray();
        let filtered = pinnedPostIds.filter(
          func(postId) {
            switch (posts.get(postId)) {
              case (null) { false };
              case (?_) { true };
            };
          }
        );
        filtered.map(
          func(postId) {
            switch (posts.get(postId)) {
              case (?postData) { postData.post };
              case (null) {
                Runtime.trap("Post should exist - filtering already checked for existence");
              };
            };
          }
        );
      };
    };
  };

  // Trending Content (Simple Example)
  public query ({ caller }) func getExplorePage() : async [MediaPost] {
    let viewablePosts = posts.values().toArray().filter(
      func(postData) : Bool {
        canViewPost(caller, postData.post.author);
      }
    ).map(func(postData) { postData.post });

    viewablePosts;
  };

  public type DirectMessage = {
    id : Text;
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  public shared ({ caller }) func sendMessage(recipient : Principal, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    let message : MessagingData = {
      sender = caller;
      recipient;
      content;
      timestamp = Time.now();
      read = false;
    };

    // Sender's sent messages
    let senderMessages = switch (messages.get(caller)) {
      case (null) {
        let newList = List.empty<MessagingData>();
        messages.add(caller, newList);
        newList;
      };
      case (?existing) { existing };
    };
    senderMessages.add(message);

    // Recipient's inbox messages
    let recipientMessages = switch (messages.get(recipient)) {
      case (null) {
        let newList = List.empty<MessagingData>();
        messages.add(recipient, newList);
        newList;
      };
      case (?existing) { existing };
    };
    recipientMessages.add(message);
  };

  public query ({ caller }) func getMessages(withUser : Principal) : async [MessagingData] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };

    let userMessages = messages.get(caller);
    switch (userMessages) {
      case (null) { [] };
      case (?messagesList) {
        messagesList.filter(
          func(msg : MessagingData) : Bool {
            (msg.sender == caller and msg.recipient == withUser) or
            (msg.sender == withUser and msg.recipient == caller);
          }
        ).toArray().sort(MessagingData.compareByTimestamp);
      };
    };
  };

  public query ({ caller }) func getConversations() : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view conversations");
    };

    let userMessages = messages.get(caller);
    switch (userMessages) {
      case (null) { [] };
      case (?messagesList) {
        let conversationSet = Set.empty<Principal>();
        for (msg in messagesList.values()) {
          if (msg.sender == caller) {
            conversationSet.add(msg.recipient);
          } else if (msg.recipient == caller) {
            conversationSet.add(msg.sender);
          };
        };
        conversationSet.toArray();
      };
    };
  };
};
