import {
  Box,
  Button,
  ButtonBase,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useSelector } from "react-redux";
import FriendButton from "components/FriendButton";
import UserImage from "components/UserImage";

const Stat = ({ value, label }) => (
  <Typography fontSize={16}>
    <strong>{value}</strong> {label}
  </Typography>
);

const ProfileHeader = ({ user, onFriendsClick, onEditClick }) => {
  const isDesktop = useMediaQuery((theme) => theme.breakpoints.up("md"));
  const currentUser = useSelector((state) => state.user);
  const name = `${user.firstName} ${user.lastName}`;

  // The signed-in user's own list is live, so the count follows it.
  const ownFriends = currentUser?.friends ?? [];
  const isOwnProfile = user._id === currentUser?._id;
  const friendCount = isOwnProfile
    ? ownFriends.length
    : user.friends.filter((id) => id !== currentUser?._id).length +
      Number(ownFriends.includes(user._id));
  const postCount = user.postCount ?? 0;

  return (
    <Box
      component="header"
      display="flex"
      alignItems="center"
      gap={{ xs: 3, md: 10 }}
      px={{ xs: 2, md: 6 }}
      py={{ xs: 3, md: 2 }}
      pb={{ md: 6 }}
    >
      <UserImage image={user.picturePath} size={isDesktop ? 150 : 77} ring />
      <Box minWidth={0}>
        <Box display="flex" flexWrap="wrap" alignItems="center" gap={2} mb={2}>
          <Typography component="h1" fontSize={20} noWrap>
            {name}
          </Typography>
          <FriendButton friendId={user._id} name={name} variant="contained" />
          {isOwnProfile && (
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={onEditClick}
            >
              Edit profile
            </Button>
          )}
        </Box>
        <Box display="flex" gap={{ xs: 2, md: 5 }} mb={2}>
          <Stat value={postCount} label={postCount === 1 ? "post" : "posts"} />
          <ButtonBase aria-label="Show friends" onClick={onFriendsClick}>
            <Stat
              value={friendCount}
              label={friendCount === 1 ? "friend" : "friends"}
            />
          </ButtonBase>
        </Box>
        {user.bio && (
          <Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {user.bio}
          </Typography>
        )}
        {user.occupation && (
          <Typography fontWeight={600}>{user.occupation}</Typography>
        )}
        {user.location && <Typography>{user.location}</Typography>}
        {isOwnProfile && (
          <Typography color="text.secondary" mt={1}>
            {user.viewedProfile} profile views • {user.impressions} post
            impressions
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default ProfileHeader;
