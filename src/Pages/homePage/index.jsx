import { useEffect } from "react";
import { Box, Typography, useMediaQuery } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { fetchFeed, fetchUser } from "api";
import UserRow from "components/UserRow";
import usePosts from "hooks/usePosts";
import FriendListWidget from "Pages/widgets/FriendListWidget";
import LoadMore from "Pages/widgets/LoadMore";
import PostWidget from "Pages/widgets/PostWidget";
import SuggestionsWidget from "Pages/widgets/SuggestionsWidget";
import { APP_NAME } from "config";
import { setUser, showNotice } from "state";

const HomePage = () => {
  const isWide = useMediaQuery((theme) => theme.breakpoints.up("lg"));
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const userId = user?._id;
  const { posts, isLoading, hasMore, hasFailed, loadMore, reload } =
    usePosts(fetchFeed);
  const isEmpty = !isLoading && !hasFailed && posts.length === 0;

  // The saved copy may be out of date, for example if someone added you.
  useEffect(() => {
    if (!userId) return;
    fetchUser(userId)
      .then((data) => dispatch(setUser({ user: data })))
      .catch((err) => dispatch(showNotice({ message: err.message })));
  }, [userId, dispatch]);

  if (!user) return null;

  return (
    <Box display="flex" justifyContent="center" gap={8}>
      <Box width="100%" maxWidth={470}>
        {posts.map((post) => (
          <PostWidget key={post._id} post={post} />
        ))}
        {isEmpty && (
          <Box textAlign="center" py={8} px={2}>
            <Typography fontSize={22} fontWeight={700}>
              Welcome to {APP_NAME}
            </Typography>
            <Typography color="text.secondary" mb={4}>
              Add friends to see their photos here, or share your first post.
            </Typography>
            <SuggestionsWidget onChange={reload} />
          </Box>
        )}
        <LoadMore
          isLoading={isLoading}
          hasMore={hasMore}
          hasFailed={hasFailed}
          onLoad={loadMore}
        />
      </Box>

      {isWide && (
        <Box component="aside" width={320} flexShrink={0}>
          <UserRow
            userId={userId}
            name={`${user.firstName} ${user.lastName}`}
            subtitle={user.occupation}
            picturePath={user.picturePath}
            size={44}
          />
          <Typography fontWeight={600} color="text.secondary" mt={3} mb={1.5}>
            Your friends
          </Typography>
          <FriendListWidget userId={userId} />
          {posts.length > 0 && (
            <Box mt={4}>
              <SuggestionsWidget />
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default HomePage;
