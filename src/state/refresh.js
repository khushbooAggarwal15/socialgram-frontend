import { fetchConversations, fetchFriendState, fetchStories } from "api";
import {
  setConversations,
  setFriendState,
  setStories,
  showNotice,
} from "state";
import { store } from "state/store";

/** Loads a list again, unless the user logged out or changed meanwhile. */
const refresh = async (load, toAction) => {
  const { token } = store.getState();
  if (!token) return;
  try {
    const data = await load();
    if (store.getState().token === token) store.dispatch(toAction(data));
  } catch (err) {
    if (store.getState().token === token) {
      store.dispatch(showNotice({ message: err.message }));
    }
  }
};

export const refreshFriends = () => refresh(fetchFriendState, setFriendState);
export const refreshStories = () =>
  refresh(fetchStories, (stories) => setStories({ stories }));
export const refreshConversations = () =>
  refresh(fetchConversations, (conversations) =>
    setConversations({ conversations })
  );
