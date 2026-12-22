import { createSlice } from "@reduxjs/toolkit";

export const initialState = {
  mode: "light",
  user: null, // user.friends is always a list of ids
  token: null,
  posts: [],
  recentSearches: [], // people opened from search, latest first
  sentRequests: [], // ids of people who have not answered yet
  receivedRequests: [], // people waiting for an answer
  stories: [], // [{ user, stories }], one entry per person
  openStoryUserId: null, // whose stories are on screen
  conversations: [], // [{ user, lastMessage, unreadCount }], latest first
  notice: null, // { message, severity } shown by <Notice />
};

/** Keeps the signed-in user's post count right without asking the server. */
const changePostCount = (state, change) => {
  if (state.user?.postCount !== undefined) state.user.postCount += change;
};

const MAX_RECENT_SEARCHES = 10;

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setMode: (state) => {
      state.mode = state.mode === "light" ? "dark" : "light";
    },
    setLogin: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.posts = [];
    },
    setLogout: (state) => {
      state.user = null;
      state.token = null;
      state.recentSearches = [];
      state.posts = [];
      state.sentRequests = [];
      state.receivedRequests = [];
      state.stories = [];
      state.openStoryUserId = null;
      state.conversations = [];
    },
    setStories: (state, action) => {
      state.stories = action.payload.stories;
    },
    markStorySeen: (state, action) => {
      for (const group of state.stories) {
        const story = group.stories.find(
          ({ _id }) => _id === action.payload.storyId
        );
        if (story) story.isSeen = true;
      }
    },
    openStories: (state, action) => {
      state.openStoryUserId = action.payload.userId;
    },
    closeStories: (state) => {
      state.openStoryUserId = null;
    },
    setConversations: (state, action) => {
      state.conversations = action.payload.conversations;
    },
    setPremium: (state, action) => {
      if (!state.user) return;
      const { isPremium, premiumUntil } = action.payload;
      state.user.isPremium = isPremium;
      state.user.premiumUntil = premiumUntil;
    },
    setUser: (state, action) => {
      if (!state.user) return;
      const { user } = action.payload;
      state.user = user;
      // Loaded posts show their author's details too.
      state.posts.forEach((post) => {
        if (post.userId !== user._id) return;
        post.firstName = user.firstName;
        post.lastName = user.lastName;
        post.userPicturePath = user.picturePath;
      });
    },
    setFriendState: (state, action) => {
      if (!state.user) return;
      const { friends, sent, received } = action.payload;
      state.user.friends = friends;
      state.sentRequests = sent;
      state.receivedRequests = received;
    },
    setPosts: (state, action) => {
      state.posts = action.payload.posts;
    },
    appendPosts: (state, action) => {
      const known = new Set(state.posts.map((post) => post._id));
      state.posts.push(
        ...action.payload.posts.filter((post) => !known.has(post._id))
      );
    },
    addPost: (state, action) => {
      state.posts.unshift(action.payload.post);
      changePostCount(state, 1);
    },
    setPost: (state, action) => {
      const { post } = action.payload;
      const index = state.posts.findIndex(({ _id }) => _id === post._id);
      if (index !== -1) state.posts[index] = post;
    },
    removePost: (state, action) => {
      state.posts = state.posts.filter(
        ({ _id }) => _id !== action.payload.postId
      );
      changePostCount(state, -1);
    },
    addRecentSearch: (state, action) => {
      const { person } = action.payload;
      state.recentSearches = [
        person,
        ...state.recentSearches.filter(({ _id }) => _id !== person._id),
      ].slice(0, MAX_RECENT_SEARCHES);
    },
    removeRecentSearch: (state, action) => {
      state.recentSearches = state.recentSearches.filter(
        ({ _id }) => _id !== action.payload.personId
      );
    },
    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },
    showNotice: (state, action) => {
      const { message, severity = "error" } = action.payload;
      state.notice = { message, severity };
    },
    clearNotice: (state) => {
      state.notice = null;
    },
  },
});

export const {
  setMode,
  setLogin,
  setLogout,
  setUser,
  setFriendState,
  setPosts,
  appendPosts,
  addPost,
  setPost,
  removePost,
  addRecentSearch,
  setStories,
  markStorySeen,
  openStories,
  closeStories,
  setConversations,
  setPremium,
  removeRecentSearch,
  clearRecentSearches,
  showNotice,
  clearNotice,
} = authSlice.actions;
export default authSlice.reducer;
