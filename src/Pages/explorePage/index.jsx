import { Box, Typography } from "@mui/material";
import { fetchExplore } from "api";
import usePosts from "hooks/usePosts";
import PostGrid from "Pages/profilePage/PostGrid";
import LoadMore from "Pages/widgets/LoadMore";

/** Posts from everybody, to find new people. */
const ExplorePage = () => {
  const { posts, isLoading, hasMore, hasFailed, loadMore } =
    usePosts(fetchExplore);

  return (
    <Box maxWidth={935} mx="auto">
      <PostGrid posts={posts} />
      {!isLoading && !hasFailed && posts.length === 0 && (
        <Typography fontSize={22} fontWeight={700} textAlign="center" py={8}>
          Nothing to explore yet
        </Typography>
      )}
      <LoadMore
        isLoading={isLoading}
        hasMore={hasMore}
        hasFailed={hasFailed}
        onLoad={loadMore}
      />
    </Box>
  );
};

export default ExplorePage;
