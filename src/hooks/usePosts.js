import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { appendPosts, setPosts, showNotice } from "state";

/**
 * Loads posts page by page. `fetchPage(before)` has to be a stable function,
 * because a new one starts the list again.
 */
const usePosts = (fetchPage) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const latestRequest = useRef(0);
  const dispatch = useDispatch();
  const posts = useSelector((state) => state.posts);

  const loadPosts = useCallback(
    async (before) => {
      latestRequest.current += 1;
      const request = latestRequest.current;
      const isCurrent = () => request === latestRequest.current;

      setIsLoading(true);
      setHasFailed(false);
      try {
        const page = await fetchPage(before);
        if (!isCurrent()) return;
        dispatch(before ? appendPosts(page) : setPosts(page));
        setHasMore(page.hasMore);
      } catch (err) {
        if (!isCurrent()) return;
        setHasFailed(true);
        dispatch(showNotice({ message: err.message }));
      } finally {
        if (isCurrent()) setIsLoading(false);
      }
    },
    [fetchPage, dispatch]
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

  const reload = useCallback(() => loadPosts(), [loadPosts]);

  return { posts, isLoading, hasMore, hasFailed, loadMore, reload };
};

export default usePosts;
