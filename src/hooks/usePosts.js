import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchFeed, fetchUserPosts } from "api";
import { appendPosts, setPosts, showNotice } from "state";

/** Loads one person's posts, or everybody's when there is no `userId`. */
const usePosts = (userId) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const latestRequest = useRef(0);
  const dispatch = useDispatch();
  const posts = useSelector((state) => state.posts);

  const loadPosts = useCallback(
    async (before) => {
      latestRequest.current += 1;
      const request = latestRequest.current;
      const isCurrent = () => request === latestRequest.current;

      setIsLoading(true);
      try {
        const page = userId
          ? await fetchUserPosts(userId, before)
          : await fetchFeed(before);
        if (!isCurrent()) return;
        dispatch(before ? appendPosts(page) : setPosts(page));
        setHasMore(page.hasMore);
      } catch (err) {
        if (isCurrent()) dispatch(showNotice({ message: err.message }));
      } finally {
        if (isCurrent()) setIsLoading(false);
      }
    },
    [userId, dispatch]
  );

  useEffect(() => {
    // Never show the previous page's posts while the new ones load.
    dispatch(setPosts({ posts: [] }));
    setHasMore(false);
    loadPosts();
    return () => {
      latestRequest.current += 1;
    };
  }, [loadPosts, dispatch]);

  const loadMore = () => loadPosts(posts[posts.length - 1]?._id);

  return { posts, isLoading, hasMore, loadMore };
};

export default usePosts;
