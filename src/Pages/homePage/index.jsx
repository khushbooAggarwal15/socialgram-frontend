import { useEffect } from "react";
import { Box, Typography, useMediaQuery } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { fetchUser } from "api";
import UserRow from "components/UserRow";
import usePosts from "hooks/usePosts";
import AdvertWidget from "Pages/widgets/AdvertWidget";
import FriendListWidget from "Pages/widgets/FriendListWidget";
import LoadMore from "Pages/widgets/LoadMore";
import PostWidget from "Pages/widgets/PostWidget";
import { setUser, showNotice } from "state";

const HomePage = () => {
  const isWide = useMediaQuery((theme) => theme.breakpoints.up("lg"));
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const userId = user?._id;
  const { posts, isLoading, hasMore, loadMore } = usePosts();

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
        {!isLoading && posts.length === 0 && (
          <Box textAlign="center" py={8}>
            <Typography fontSize={22} fontWeight={700}>
              No posts yet
            </Typography>
            <Typography color="text.secondary">
              Use Create to share the first one.
            </Typography>
          </Box>
        )}
        <LoadMore isLoading={isLoading} hasMore={hasMore} onClick={loadMore} />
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
          <Box mt={4}>
            <AdvertWidget />
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default HomePage;
