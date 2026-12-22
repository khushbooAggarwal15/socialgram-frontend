import { useState } from "react";
import { ChatBubble, Favorite } from "@mui/icons-material";
import { Box, ButtonBase, Dialog, Typography } from "@mui/material";
import { assetUrl } from "config";
import PostWidget from "Pages/widgets/PostWidget";

const Tile = ({ post, onClick }) => {
  const [isImageBroken, setIsImageBroken] = useState(false);
  const hasImage = post.picturePath && !isImageBroken;

  return (
    <ButtonBase
      aria-label="Open post"
      onClick={onClick}
      sx={{
        position: "relative",
        aspectRatio: "1",
        overflow: "hidden",
        borderRadius: 1,
        bgcolor: "field",
        "&:hover .stats, &.Mui-focusVisible .stats": { opacity: 1 },
      }}
    >
      {hasImage ? (
        <Box
          component="img"
          alt=""
          loading="lazy"
          src={assetUrl(post.picturePath)}
          onError={() => setIsImageBroken(true)}
          sx={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <Typography
          p={2}
          sx={{
            display: "-webkit-box",
            WebkitLineClamp: 4,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            overflowWrap: "anywhere",
          }}
        >
          {post.description}
        </Typography>
      )}
      <Box
        className="stats"
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          color: "#FFFFFF",
          bgcolor: "rgba(0, 0, 0, 0.45)",
          opacity: 0,
          transition: "opacity 0.15s",
        }}
      >
        <Favorite fontSize="small" />
        <strong>{Object.keys(post.likes ?? {}).length}</strong>
        <ChatBubble fontSize="small" />
        <strong>{post.comments?.length ?? 0}</strong>
      </Box>
    </ButtonBase>
  );
};

/** A grid of posts that open in a dialog. */
const PostGrid = ({ posts }) => {
  const [openPostId, setOpenPostId] = useState(null);
  const openPost = posts.find((post) => post._id === openPostId);

  return (
    <>
      <Box
        display="grid"
        gridTemplateColumns="repeat(3, minmax(0, 1fr))"
        gap="4px"
        pt="4px"
      >
        {posts.map((post) => (
          <Tile
            key={post._id}
            post={post}
            onClick={() => setOpenPostId(post._id)}
          />
        ))}
      </Box>
      {openPost && (
        <Dialog open fullWidth maxWidth="sm" onClose={() => setOpenPostId(null)}>
          <Box px={{ md: 2 }} pb={1}>
            <PostWidget post={openPost} showComments />
          </Box>
        </Dialog>
      )}
    </>
  );
};

export default PostGrid;
