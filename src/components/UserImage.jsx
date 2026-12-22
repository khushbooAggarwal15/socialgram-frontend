import { Avatar, Box } from "@mui/material";
import { assetUrl } from "config";
import { STORY_RING } from "theme";

/** Falls back to a person icon when there is no picture or it cannot load. */
const UserImage = ({ image, size = 32, ring = false }) => {
  const avatar = (
    <Avatar alt="user" src={assetUrl(image)} sx={{ width: size, height: size }} />
  );
  if (!ring) return avatar;

  return (
    <Box borderRadius="50%" p="2px" sx={{ background: STORY_RING }}>
      <Box borderRadius="50%" p="2px" bgcolor="background.default">
        {avatar}
      </Box>
    </Box>
  );
};

export default UserImage;
