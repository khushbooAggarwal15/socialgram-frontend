import { Box, Button, ButtonBase, Typography, useMediaQuery } from "@mui/material";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import FriendButton from "components/FriendButton";
import StoryAvatar from "components/StoryAvatar";
import UserName from "components/UserName";

const Stat = ({ value, label }) => (
  <Typography fontSize={16} color="text.secondary">
    <Box component="strong" color="text.primary">
      {value}
    </Box>{" "}
    {label}
  </Typography>
);

const GrayButton = (props) => (
  <Button
    fullWidth
    color="inherit"
    sx={{
      bgcolor: "action.selected",
      "&:hover": { bgcolor: "action.focus" },
    }}
    {...props}
  />
);

const ProfileHeader = ({ user, onFriendsClick, onEditClick, onStoryClick }) => {
  const isDesktop = useMediaQuery((theme) => theme.breakpoints.up("md"));
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user);
  const name = `${user.firstName} ${user.lastName}`;

  // The signed-in user's own list is live, so the count follows it.
  const ownFriends = currentUser?.friends ?? [];
  const isOwnProfile = user._id === currentUser?._id;
  const isFriend = ownFriends.includes(user._id);
  const friendCount = isOwnProfile
    ? ownFriends.length
    : user.friends.filter((id) => id !== currentUser?._id).length +
      Number(isFriend);
  const postCount = user.postCount ?? 0;

  return (
    <Box
      component="header"
      maxWidth={640}
      mx="auto"
      px={2}
      pt={{ xs: 3, md: 2 }}
      pb={4}
    >
      <Box display="flex" alignItems="center" gap={{ xs: 3, md: 6 }}>
        <StoryAvatar
          userId={user._id}
          name={name}
          image={user.picturePath}
          size={isDesktop ? 150 : 86}
        />
        <Box minWidth={0} flexGrow={1}>
          <UserName
            user={user}
            component="h1"
            fontSize={{ xs: 20, md: 24 }}
            fontWeight={700}
            badgeSize={20}
          />
          <Box display="flex" gap={{ xs: 2, md: 4 }} mt={1}>
            <Stat value={postCount} label={postCount === 1 ? "post" : "posts"} />
            <ButtonBase aria-label="Show friends" onClick={onFriendsClick}>
              <Stat
                value={friendCount}
                label={friendCount === 1 ? "friend" : "friends"}
              />
            </ButtonBase>
          </Box>
          {user.occupation && (
            <Typography color="text.secondary" mt={1}>
              {user.occupation}
            </Typography>
          )}
          {user.location && (
            <Typography color="text.secondary">{user.location}</Typography>
          )}
          {user.bio && (
            <Typography
              mt={1}
              sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
            >
              {user.bio}
            </Typography>
          )}
        </Box>
      </Box>

      <Box display="flex" gap={1} mt={3}>
        {isOwnProfile ? (
          <>
            <GrayButton onClick={onEditClick}>Edit profile</GrayButton>
            <GrayButton onClick={onStoryClick}>Add to story</GrayButton>
          </>
        ) : (
          <>
            <FriendButton
              friendId={user._id}
              name={name}
              variant="contained"
              fullWidth
            />
            {isFriend && (
              <GrayButton onClick={() => navigate(`/messages/${user._id}`)}>
                Message
              </GrayButton>
            )}
          </>
        )}
      </Box>
    </Box>
  );
};

export default ProfileHeader;
