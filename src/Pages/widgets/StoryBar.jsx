import { AddCircle } from "@mui/icons-material";
import { Box, ButtonBase, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import StoryAvatar from "components/StoryAvatar";
import UserImage from "components/UserImage";

const SIZE = 60;

const Item = ({ label, children }) => (
  <Box width={76} flexShrink={0} textAlign="center">
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height={SIZE + 8}
      position="relative"
    >
      {children}
    </Box>
    <Typography noWrap variant="body2" mt={0.5}>
      {label}
    </Typography>
  </Box>
);

/** Stories of the signed-in user and their friends, above the feed. */
const StoryBar = ({ onCreate }) => {
  const user = useSelector((state) => state.user);
  const groups = useSelector((state) => state.stories);
  const friends = groups.filter((group) => group.user._id !== user._id);

  return (
    <Box
      component="section"
      aria-label="Stories"
      display="flex"
      gap={0.5}
      py={1.5}
      px={{ xs: 1, md: 0 }}
      mb={1}
      overflow="auto"
      sx={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}
    >
      <Item label="Your story">
        {groups.length > friends.length ? (
          <StoryAvatar
            userId={user._id}
            name="yourself"
            image={user.picturePath}
            size={SIZE}
          />
        ) : (
          <UserImage image={user.picturePath} size={SIZE} />
        )}
        <ButtonBase
          aria-label="Add to your story"
          onClick={onCreate}
          sx={{
            position: "absolute",
            right: 4,
            bottom: 0,
            borderRadius: "50%",
            bgcolor: "background.default",
          }}
        >
          <AddCircle color="primary" />
        </ButtonBase>
      </Item>
      {friends.map(({ user: friend }) => (
        <Item key={friend._id} label={friend.firstName}>
          <StoryAvatar
            userId={friend._id}
            name={`${friend.firstName} ${friend.lastName}`}
            image={friend.picturePath}
            size={SIZE}
          />
        </Item>
      ))}
    </Box>
  );
};

export default StoryBar;
