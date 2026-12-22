import { useEffect, useRef } from "react";
import { Box, Button, CircularProgress } from "@mui/material";

/** Loads the next page when scrolled near. After a failure it shows a button. */
const LoadMore = ({ isLoading, hasMore, hasFailed, onLoad }) => {
  const element = useRef(null);
  const latestOnLoad = useRef(onLoad);
  const isAutomatic = "IntersectionObserver" in window && !hasFailed;

  useEffect(() => {
    latestOnLoad.current = onLoad;
  });

  useEffect(() => {
    if (!isAutomatic || isLoading || !hasMore) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && latestOnLoad.current(),
      { rootMargin: "400px" }
    );
    observer.observe(element.current);
    return () => observer.disconnect();
  }, [isAutomatic, isLoading, hasMore]);

  return (
    <Box ref={element} textAlign="center" py={3}>
      {isLoading && <CircularProgress size={28} aria-label="Loading posts" />}
      {!isLoading && hasMore && !isAutomatic && (
        <Button onClick={onLoad}>Load more</Button>
      )}
    </Box>
  );
};

export default LoadMore;
