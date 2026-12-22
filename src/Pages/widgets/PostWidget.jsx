import { useState } from "react";
import {
  ChatBubbleOutlineOutlined,
  FavoriteBorderOutlined,
  FavoriteOutlined,
  MoreHoriz,
} from "@mui/icons-material";
import { Box, Button, IconButton, InputBase, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { addComment, deletePost, likePost } from "api";
import ConfirmDialog from "components/ConfirmDialog";
import FriendButton from "components/FriendButton";
import UserRow from "components/UserRow";
import { assetUrl } from "config";
import { removePost, setPost, showNotice } from "state";
import { LIKE_COLOR } from "theme";
import { timeAgo } from "utils/timeAgo";

const MAX_COMMENT_LENGTH = 500;

/** "Name text", as used for captions and comments. */
const NamedText = ({ name, children }) => (
  <Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
    {name && <strong>{name} </strong>}
    {children}
  </Typography>
);

const PostWidget = ({ post, showComments = false }) => {
  const { _id: postId, likes = {}, comments = [] } = post;
  const [isCommentsOpen, setIsCommentsOpen] = useState(showComments);
  const [comment, setComment] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isImageBroken, setIsImageBroken] = useState(false);
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.user?._id);
  const isLiked = Boolean(likes[userId]);
  const likeCount = Object.keys(likes).length;
  const name = `${post.firstName} ${post.lastName}`;
  const subtitle = [post.location, timeAgo(post.createdAt)]
    .filter(Boolean)
    .join(" • ");

  /** Runs one request at a time and shows a message if it fails. */
  const save = async (action) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await action();
    } catch (err) {
      dispatch(showNotice({ message: err.message }));
    } finally {
      setIsSaving(false);
    }
  };

  const handleLike = () =>
    save(async () => dispatch(setPost({ post: await likePost(postId) })));

  const handleComment = (event) => {
    event.preventDefault();
    save(async () => {
      dispatch(setPost({ post: await addComment(postId, comment) }));
      setComment("");
      setIsCommentsOpen(true);
    });
  };

  const handleDelete = () => {
    setIsDeleteOpen(false);
    save(async () => {
      await deletePost(postId);
      dispatch(removePost({ postId }));
    });
  };

  return (
    <Box component="article" borderBottom={1} borderColor="divider" pb={1}>
      <Box display="flex" alignItems="center" gap={1} px={{ xs: 1.5, md: 0.5 }} py={1.5}>
        <UserRow
          userId={post.userId}
          name={name}
          subtitle={subtitle}
          picturePath={post.userPicturePath}
          ring
        />
        <FriendButton friendId={post.userId} name={name} addOnly />
        {post.userId === userId && (
          <IconButton
            aria-label="Delete post"
            disabled={isSaving}
            onClick={() => setIsDeleteOpen(true)}
          >
            <MoreHoriz />
          </IconButton>
        )}
      </Box>

      {post.picturePath && !isImageBroken && (
        <Box
          component="img"
          alt="post"
          loading="lazy"
          src={assetUrl(post.picturePath)}
          onError={() => setIsImageBroken(true)}
          onDoubleClick={() => !isLiked && handleLike()}
          sx={{
            display: "block",
            width: "100%",
            maxHeight: 585,
            objectFit: "cover",
            border: 1,
            borderColor: "divider",
            borderRadius: 1,
          }}
        />
      )}

      <Box px={{ xs: 1.5, md: 0.5 }}>
        <Box ml={-1}>
          <IconButton
            aria-label={isLiked ? "Unlike" : "Like"}
            color="inherit"
            disabled={isSaving}
            onClick={handleLike}
          >
            {isLiked ? (
              <FavoriteOutlined sx={{ color: LIKE_COLOR }} />
            ) : (
              <FavoriteBorderOutlined />
            )}
          </IconButton>
          <IconButton
            aria-label="Comments"
            color="inherit"
            onClick={() => setIsCommentsOpen(!isCommentsOpen)}
          >
            <ChatBubbleOutlineOutlined />
          </IconButton>
        </Box>

        <Typography fontWeight={600}>
          {likeCount === 0
            ? "Be the first to like this"
            : `${likeCount} ${likeCount === 1 ? "like" : "likes"}`}
        </Typography>
        {post.description && (
          <NamedText name={name}>{post.description}</NamedText>
        )}

        {comments.length > 0 && !isCommentsOpen && (
          <Button
            color="inherit"
            size="small"
            onClick={() => setIsCommentsOpen(true)}
            sx={{ p: 0, color: "text.secondary", fontWeight: 400 }}
          >
            {comments.length === 1
              ? "View 1 comment"
              : `View all ${comments.length} comments`}
          </Button>
        )}
        {isCommentsOpen &&
          comments.map((item, index) => (
            // Older comments are plain strings.
            <NamedText key={index} name={item.name}>
              {item.text ?? item}
            </NamedText>
          ))}

        <Box component="form" display="flex" onSubmit={handleComment}>
          <InputBase
            fullWidth
            placeholder="Add a comment..."
            inputProps={{
              maxLength: MAX_COMMENT_LENGTH,
              "aria-label": "Add a comment",
            }}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
          {comment.trim() && (
            <Button type="submit" disabled={isSaving}>
              Post
            </Button>
          )}
        </Box>
      </Box>

      {isDeleteOpen && (
        <ConfirmDialog
          title="Delete post?"
          text="Are you sure you want to delete this post?"
          action="Delete"
          onConfirm={handleDelete}
          onClose={() => setIsDeleteOpen(false)}
        />
      )}
    </Box>
  );
};

export default PostWidget;
