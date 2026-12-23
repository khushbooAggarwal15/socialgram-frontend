import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { fetchComments } from "api";
import { showNotice } from "state";

/** Loads the comments of a post, latest page first, once `isOpen` is true. */
const useComments = (postId, isOpen) => {
  const [comments, setComments] = useState([]); // oldest first
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isMounted = useRef(false);
  const dispatch = useDispatch();

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  /** Puts comments in order, leaving out those already there. */
  const merge = useCallback((added) => {
    setComments((current) => {
      const byId = new Map([...current, ...added].map((item) => [item._id, item]));
      return [...byId.values()].sort((a, b) => (a._id < b._id ? -1 : 1));
    });
  }, []);

  const load = useCallback(
    async (before) => {
      setIsLoading(true);
      try {
        const page = await fetchComments(postId, before);
        if (!isMounted.current) return;
        merge(page.comments);
        setHasMore(page.hasMore);
      } catch (err) {
        if (isMounted.current) dispatch(showNotice({ message: err.message }));
      } finally {
        if (isMounted.current) setIsLoading(false);
      }
    },
    [postId, merge, dispatch]
  );

  useEffect(() => {
    if (isOpen) load();
  }, [isOpen, load]);

  const loadOlder = () => load(comments[0]?._id);

  return { comments, hasMore, isLoading, loadOlder, merge };
};

export default useComments;
