import { Box, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import StoryAvatar from "./StoryAvatar";
import UserImage from "./UserImage";
import UserName from "./UserName";

/**
 * Picture, name and an optional second line, linking to the profile.
 * With `hasStory` the picture opens the person's story instead.
 */
const UserRow = ({ user, subtitle, size, hasStory, onClick }) => {
  const picture = hasStory ? (
    <StoryAvatar
      userId={user._id}
      name={`${user.firstName} ${user.lastName}`}
      image={user.picturePath}
      size={size}
    />
  ) : (
    <UserImage image={user.picturePath} size={size} />
  );

  return (
    <Box display="flex" alignItems="center" gap={1.5} minWidth={0} flexGrow={1}>
      {hasStory && picture}
      <Box
        component={Link}
        to={`/profile/${user._id}`}
        onClick={onClick}
        display="flex"
        alignItems="center"
        gap={1.5}
        minWidth={0}
        flexGrow={1}
        sx={{ color: "inherit", textDecoration: "none" }}
      >
        {!hasStory && picture}
        <Box minWidth={0}>
          <UserName user={user} />
          {subtitle && (
            <Typography noWrap variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default UserRow;
