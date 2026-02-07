# Specification

## Summary
**Goal:** Build Pinsta, an Instagram-like social app with Internet Identity auth, core social posting features, explore/trending, notifications, DMs, and pinning, using a clean minimal mobile-first UI.

**Planned changes:**
- Add Internet Identity authentication (sign in/out) and propagate authenticated user state across the app; attribute all user actions to the authenticated principal.
- Implement backend (single Motoko actor) data models and methods for profiles (customization + privacy), posts (photo/video + caption), likes, comments, follows, pinned posts, notifications, direct messages, and trending/explore indexing.
- Build mobile-first navigation and screens/routes: Home Feed, Reels/Videos, Explore, Notifications, Messages, and Profile.
- Implement profile creation/editing (display name, handle, bio, avatar, optional links, customization) and privacy mode (public/private) with server-side enforcement.
- Implement post creation/publishing (photo or short video + caption), media storage suitable for canisters, and rendering in feeds, profile grid, and post detail views.
- Implement Home Feed with pagination/incremental loading and efficient rendering for media-heavy scrolling.
- Implement engagement: like/unlike, commenting, and persistent counts/state.
- Implement social graph: follow/unfollow, followers/following lists, and private-content gating based on follow relationship.
- Implement Explore: trending grid/list and search for users and posts with navigation to results.
- Implement Reels/Videos: vertical video browsing with playback controls (mute/unmute, play/pause) and like/comment actions.
- Implement Notifications: generate for likes/comments/follows and display list with unread/read state.
- Implement Direct Messaging: 1:1 inbox, thread view, sending, persistence, with manual refresh or polling (no WebSockets).
- Implement pin/unpin posts and show a dedicated pinned section on profiles with stable ordering.
- Apply a coherent clean minimal theme (neutral palette with distinct accent; avoid blue/purple as primary) across all screens.
- Add generated brand assets (logo + app icon) and wire them into the app shell (e.g., header/login screen) and favicon/app icon where applicable.

**User-visible outcome:** Users can sign in with Internet Identity, create and manage a profile (including privacy), publish photo/video posts, browse a performant feed, like/comment/follow, discover content via Explore and Reels, receive notifications, send direct messages, and pin favorite posts to their profile within a consistent minimal UI.
