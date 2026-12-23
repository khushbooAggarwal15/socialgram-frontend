import axios from "axios";
import { API_URL } from "config";
import { setLogout, showNotice } from "state";
import { store } from "state/store";

const client = axios.create({ baseURL: API_URL });

// Every request carries the session token in its headers.
client.interceptors.request.use((config) => {
  const { token } = store.getState();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

// Replies are reduced to their data, and failures to a readable Error.
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const { response, config } = error;
    if (!response) {
      throw new Error(
        "Couldn't connect. Check your internet connection and try again."
      );
    }

    const message =
      response.data?.message || "Something went wrong. Please try again.";
    // Ignore late replies that belong to a session which has already ended.
    const { token } = store.getState();
    const sent = config.headers.get("Authorization");
    if (response.status === 401 && token && sent === `Bearer ${token}`) {
      store.dispatch(setLogout());
      store.dispatch(showNotice({ message }));
    }
    throw Object.assign(new Error(message), { status: response.status });
  }
);

const request = (url, { method = "GET", body, headers } = {}) =>
  client.request({ url, method, data: body, headers });

const toFormData = (fields) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    // An empty text is kept, so that a bio can be cleared.
    if (value !== null && value !== undefined) formData.append(key, value);
  });
  return formData;
};

const pageQuery = (before) => (before ? `?before=${before}` : "");

export const sendCode = (email) =>
  request("/auth/send-code", { method: "POST", body: { email } });
// "requestId" is what sendCode or forgotPassword answered.
export const verifyCode = (requestId, email, code) =>
  request("/auth/verify-code", {
    method: "POST",
    body: { requestId, email, code },
  });
export const register = (fields, verificationToken) =>
  request("/auth/register", {
    method: "POST",
    body: toFormData(fields),
    headers: { "X-Verification-Token": verificationToken },
  });
export const forgotPassword = (email) =>
  request("/auth/forgot-password", { method: "POST", body: { email } });
export const resetPassword = (fields, verificationToken) =>
  request("/auth/reset-password", {
    method: "POST",
    body: fields,
    headers: { "X-Verification-Token": verificationToken },
  });
export const login = (credentials) =>
  request("/auth/login", { method: "POST", body: credentials });

export const fetchUser = (userId) => request(`/users/${userId}`);
export const fetchFriends = (userId) => request(`/users/${userId}/friends`);
export const searchUsers = (text) =>
  request(`/users/search?q=${encodeURIComponent(text)}`);
export const fetchSuggestions = () => request("/users/suggestions");
export const updateUser = (userId, fields) =>
  request(`/users/${userId}`, { method: "PATCH", body: toFormData(fields) });
// These all return the caller's { friends, sent, received }.
export const fetchFriendState = () => request("/users/requests");
export const sendFriendRequest = (userId) =>
  request(`/users/${userId}/request`, { method: "POST" });
export const removeFriendRequest = (userId) =>
  request(`/users/${userId}/request`, { method: "DELETE" });
export const acceptFriendRequest = (userId) =>
  request(`/users/${userId}/accept`, { method: "POST" });
export const removeFriend = (userId) =>
  request(`/users/${userId}/friend`, { method: "DELETE" });

export const fetchFeed = (before) => request(`/posts${pageQuery(before)}`);
export const fetchExplore = (before) =>
  request(`/posts/explore${pageQuery(before)}`);
export const fetchUserPosts = (userId, before) =>
  request(`/posts/${userId}/posts${pageQuery(before)}`);
export const createPost = (fields) =>
  request("/posts", { method: "POST", body: toFormData(fields) });
export const likePost = (postId) =>
  request(`/posts/${postId}/like`, { method: "PATCH" });
export const fetchComments = (postId, before) =>
  request(`/posts/${postId}/comments${pageQuery(before)}`);
export const addComment = (postId, text) =>
  request(`/posts/${postId}/comments`, { method: "POST", body: { text } });
export const deletePost = (postId) =>
  request(`/posts/${postId}`, { method: "DELETE" });

export const fetchStories = () => request("/stories");
export const createStory = (picture) =>
  request("/stories", { method: "POST", body: toFormData({ picture }) });
export const viewStory = (storyId) =>
  request(`/stories/${storyId}/view`, { method: "POST" });
export const fetchStoryViewers = (storyId) =>
  request(`/stories/${storyId}/viewers`);
export const deleteStory = (storyId) =>
  request(`/stories/${storyId}`, { method: "DELETE" });

export const fetchConversations = () => request("/messages");
export const fetchMessages = (userId, before) =>
  request(`/messages/${userId}${pageQuery(before)}`);
export const sendMessage = (userId, text) =>
  request(`/messages/${userId}`, { method: "POST", body: { text } });
export const markRead = (userId) =>
  request(`/messages/${userId}/read`, { method: "POST" });

export const fetchPlan = () => request("/premium");
export const createOrder = () => request("/premium/order", { method: "POST" });
export const confirmPayment = (result) =>
  request("/premium/confirm", { method: "POST", body: result });
