import { Verified } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import UserImage from "components/UserImage";
import { timeAgo } from "utils/timeAgo";

const TEXT_STYLES = { whiteSpace: "pre-wrap", overflowWrap: "anywhere" };

/** One comment: who wrote it, the text, and how long ago. */
const Comment = ({ comment }) => {
  // Older comments are plain strings.
  if (typeof comment === "string") {
    return (
      <Typography component="li" sx={TEXT_STYLES}>
        {comment}
      </Typography>
    );
  }

  const { userId, name, text, createdAt, picturePath, isPremium } = comment;
  const profile = `/profile/${userId}`;
  return (
    <Box component="li" display="flex" gap={1.5}>
      <Box component={Link} to={profile} aria-label={name} flexShrink={0}>
        <UserImage image={picturePath} size={32} />
      </Box>
      <Box minWidth={0}>
        <Typography sx={TEXT_STYLES}>
          <Box
            component={Link}
            to={profile}
            sx={{ color: "inherit", textDecoration: "none", fontWeight: 600 }}
          >
            {name}
          </Box>
          {isPremium && (
            <Verified
              color="primary"
              titleAccess="Premium member"
              sx={{ fontSize: 14, ml: 0.5, verticalAlign: "-2px" }}
            />
          )}{" "}
          {text}
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.25}>
          {timeAgo(createdAt)}
        </Typography>
      </Box>
    </Box>
  );
};

export default Comment;
