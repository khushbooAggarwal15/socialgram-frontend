import reducer, {
  addPost,
  appendPosts,
  initialState,
  removePost,
  setFriendState,
  setLogin,
  setLogout,
} from "./index";

const loggedIn = reducer(
  initialState,
  setLogin({ user: { _id: "1", friends: [] }, token: "abc" })
);

test("logging out clears the session but keeps the theme", () => {
  const state = reducer({ ...loggedIn, mode: "dark" }, setLogout());
  expect(state).toEqual({ ...initialState, mode: "dark" });
});

test("a late friend update after logout is ignored", () => {
  expect(reducer(initialState, setFriendState({ friends: ["2"], sent: [], received: [] })).user).toBeNull();
});

test("posts are added, paged without duplicates, and removed", () => {
  let state = reducer(loggedIn, addPost({ post: { _id: "b" } }));
  state = reducer(state, appendPosts({ posts: [{ _id: "b" }, { _id: "a" }] }));
  expect(state.posts.map((post) => post._id)).toEqual(["b", "a"]);
  state = reducer(state, removePost({ postId: "b" }));
  expect(state.posts.map((post) => post._id)).toEqual(["a"]);
});
