import { API_URL } from "config";
import { setLogout, showNotice } from "state";
import { store } from "state/store";

/** Sends a request, and throws an Error with a readable message on failure. */
const request = async (path, { method = "GET", body } = {}) => {
  const { token } = store.getState();
  const isForm = body instanceof FormData;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && !isForm && { "Content-Type": "application/json" }),
      },
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }

  const data = await response.json().catch(() => null);
  if (response.ok) return data;

  const message = data?.message || "Something went wrong. Please try again.";
  // Ignore late replies that belong to a session which has already ended.
  if (response.status === 401 && token && store.getState().token === token) {
    store.dispatch(setLogout());
    store.dispatch(showNotice({ message }));
  }
  throw new Error(message);
};

const toFormData = (fields) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value) formData.append(key, value);
  });
  return formData;
};

const pageQuery = (before) => (before ? `?before=${before}` : "");

export const register = (fields) =>
  request("/auth/register", { method: "POST", body: toFormData(fields) });
export const login = (credentials) =>
  request("/auth/login", { method: "POST", body: credentials });

export const fetchUser = (userId) => request(`/users/${userId}`);
export const fetchFriends = (userId) => request(`/users/${userId}/friends`);
export const searchUsers = (text) =>
  request(`/users/search?q=${encodeURIComponent(text)}`);
export const toggleFriend = (userId, friendId) =>
  request(`/users/${userId}/${friendId}`, { method: "PATCH" });

export const fetchFeed = (before) => request(`/posts${pageQuery(before)}`);
export const fetchUserPosts = (userId, before) =>
  request(`/posts/${userId}/posts${pageQuery(before)}`);
export const createPost = (fields) =>
  request("/posts", { method: "POST", body: toFormData(fields) });
export const likePost = (postId) =>
  request(`/posts/${postId}/like`, { method: "PATCH" });
export const addComment = (postId, text) =>
  request(`/posts/${postId}/comments`, { method: "POST", body: { text } });
export const deletePost = (postId) =>
  request(`/posts/${postId}`, { method: "DELETE" });
