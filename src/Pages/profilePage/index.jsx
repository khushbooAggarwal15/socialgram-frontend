import { useCallback, useEffect, useState } from "react";
import { Box, Dialog, DialogTitle, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { fetchUser, fetchUserPosts } from "api";
import usePosts from "hooks/usePosts";
import FriendListWidget from "Pages/widgets/FriendListWidget";
import LoadMore from "Pages/widgets/LoadMore";
import { setUser as setCurrentUser } from "state";
import EditProfileDialog from "./EditProfileDialog";
import PostGrid from "./PostGrid";
import ProfileHeader from "./ProfileHeader";

const Profile = ({ userId }) => {
  const [fetchedUser, setFetchedUser] = useState(null);
  const [error, setError] = useState("");
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user);
  const fetchPage = useCallback(
    (before) => fetchUserPosts(userId, before),
    [userId]
  );
  const { posts, isLoading, hasMore, hasFailed, loadMore } =
    usePosts(fetchPage);

  const isOwnProfile = currentUser?._id === userId;
  // The stored copy of the signed-in user keeps its counts up to date.
  const user = fetchedUser && isOwnProfile ? currentUser : fetchedUser;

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
      <ProfileHeader
        user={user}
        onFriendsClick={() => setIsFriendsOpen(true)}
        onEditClick={() => setIsEditOpen(true)}
      />
      <Box borderTop={1} borderColor="divider">
        <PostGrid posts={posts} />
      </Box>
      {!isLoading && !hasFailed && posts.length === 0 && (
        <Typography fontSize={22} fontWeight={700} textAlign="center" py={8}>
          No posts yet
        </Typography>
      )}
      <LoadMore
        isLoading={isLoading}
        hasMore={hasMore}
        hasFailed={hasFailed}
        onLoad={loadMore}
      />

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

      {isEditOpen && (
        <EditProfileDialog user={user} onClose={() => setIsEditOpen(false)} />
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
