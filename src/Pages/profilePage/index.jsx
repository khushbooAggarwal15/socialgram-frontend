import { useEffect, useState } from "react";
import { Box, Dialog, DialogTitle, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { fetchUser } from "api";
import usePosts from "hooks/usePosts";
import FriendListWidget from "Pages/widgets/FriendListWidget";
import LoadMore from "Pages/widgets/LoadMore";
import PostWidget from "Pages/widgets/PostWidget";
import { setUser as setCurrentUser } from "state";
import PostGrid from "./PostGrid";
import ProfileHeader from "./ProfileHeader";

const Profile = ({ userId }) => {
  const [fetchedUser, setFetchedUser] = useState(null);
  const [error, setError] = useState("");
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [openPostId, setOpenPostId] = useState(null);
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user);
  const { posts, isLoading, hasMore, loadMore } = usePosts(userId);

  const isOwnProfile = currentUser?._id === userId;
  // The stored copy of the signed-in user keeps its counts up to date.
  const user = fetchedUser && isOwnProfile ? currentUser : fetchedUser;
  const openPost = posts.find((post) => post._id === openPostId);

  useEffect(() => {
    let isCurrent = true;
    fetchUser(userId)
      .then((data) => {
        if (!isCurrent) return;
        if (isOwnProfile) dispatch(setCurrentUser({ user: data }));
        setFetchedUser(data);
      })
      .catch((err) => isCurrent && setError(err.message));
    return () => {
      isCurrent = false;
    };
  }, [userId, isOwnProfile, dispatch]);

  if (error) {
    return (
      <Typography fontSize={22} fontWeight={700} textAlign="center" mt={8}>
        {error}
      </Typography>
    );
  }
  if (!user) return null;

  return (
    <Box maxWidth={935} mx="auto">
      <ProfileHeader user={user} onFriendsClick={() => setIsFriendsOpen(true)} />
      <PostGrid posts={posts} onSelect={setOpenPostId} />
      {!isLoading && posts.length === 0 && (
        <Typography fontSize={22} fontWeight={700} textAlign="center" py={8}>
          No posts yet
        </Typography>
      )}
      <LoadMore isLoading={isLoading} hasMore={hasMore} onClick={loadMore} />

      <Dialog
        open={isFriendsOpen}
        fullWidth
        maxWidth="xs"
        onClose={() => setIsFriendsOpen(false)}
      >
        <DialogTitle textAlign="center" fontSize="1rem" fontWeight={600}>
          Friends
        </DialogTitle>
        <Box px={3} pb={3}>
          <FriendListWidget
            userId={userId}
            onSelect={() => setIsFriendsOpen(false)}
          />
        </Box>
      </Dialog>

      {openPost && (
        <Dialog open fullWidth maxWidth="sm" onClose={() => setOpenPostId(null)}>
          <Box px={{ md: 2 }} pb={1}>
            <PostWidget post={openPost} showComments />
          </Box>
        </Dialog>
      )}
    </Box>
  );
};

/** The key gives every profile a fresh start, with nothing left from the last. */
const ProfilePage = () => {
  const { userId } = useParams();
  return <Profile key={userId} userId={userId} />;
};

export default ProfilePage;
