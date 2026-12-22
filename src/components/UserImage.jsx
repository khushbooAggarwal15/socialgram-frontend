import { Avatar, Box } from "@mui/material";
import { assetUrl } from "config";
import { STORY_RING } from "theme";

/**
 * Falls back to a person icon when there is no picture or it cannot load.
 * `ring` is "new" or "seen" for people who have a story.
 */
const UserImage = ({ image, size = 32, ring }) => {
  const avatar = (
    <Avatar alt="" src={assetUrl(image)} sx={{ width: size, height: size }} />
  );
  if (!ring) return avatar;

  return (
    <Box
      borderRadius="50%"
      p="2px"
      sx={{ background: ring === "new" ? STORY_RING : "#8E8E8E" }}
    >
      <Box borderRadius="50%" p="2px" bgcolor="background.default">
        {avatar}
      </Box>
    </Box>
  );
};

export default UserImage;
