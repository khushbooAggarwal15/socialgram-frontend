import { useCallback, useEffect, useState } from "react";
import { CameraAltOutlined, GridOn } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useOutletContext, useParams } from "react-router-dom";
import { fetchUser, fetchUserPosts } from "api";
import DialogShell from "components/DialogShell";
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
  const { openCreate } = useOutletContext();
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
        onStoryClick={() => openCreate("story")}
      />
      <Box borderTop={1} borderColor="divider">
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          gap={0.75}
          py={1.5}
        >
          <GridOn sx={{ fontSize: 14 }} />
          <Typography variant="body2" fontWeight={600} letterSpacing={1}>
            POSTS
          </Typography>
        </Box>
        <PostGrid posts={posts} />
      </Box>
      {!isLoading && !hasFailed && posts.length === 0 && (
        <Box textAlign="center" py={6} px={2}>
          <Box
            display="inline-flex"
            p={2}
            mb={2}
            border={2}
            borderRadius="50%"
          >
            <CameraAltOutlined sx={{ fontSize: 36 }} />
          </Box>
          <Typography fontSize={28} fontWeight={800}>
            {isOwnProfile ? "Share photos" : "No posts yet"}
          </Typography>
          {isOwnProfile && (
            <>
              <Typography mt={1} mb={1}>
                When you share photos, they will appear on your profile.
              </Typography>
              <Button onClick={() => openCreate("post")}>
                Share your first photo
              </Button>
            </>
          )}
        </Box>
      )}
      <LoadMore
        isLoading={isLoading}
        hasMore={hasMore}
        hasFailed={hasFailed}
        onLoad={loadMore}
      />

      {isFriendsOpen && (
        <DialogShell
          title="Friends"
          maxWidth="xs"
          onClose={() => setIsFriendsOpen(false)}
        >
          <Box p={3}>
            <FriendListWidget
              userId={userId}
              onSelect={() => setIsFriendsOpen(false)}
            />
          </Box>
        </DialogShell>
      )}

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
