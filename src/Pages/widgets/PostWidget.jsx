import { useState } from "react";
import {
  FavoriteBorderOutlined,
  FavoriteOutlined,
  MoreHoriz,
} from "@mui/icons-material";
import { Box, Button, IconButton, InputBase, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { addComment, deletePost, likePost } from "api";
import CommentIcon from "components/CommentIcon";
import ConfirmDialog from "components/ConfirmDialog";
import FriendButton from "components/FriendButton";
import UserImage from "components/UserImage";
import UserRow from "components/UserRow";
import { assetUrl } from "config";
import useComments from "hooks/useComments";
import { removePost, setPost, showNotice } from "state";
import { LIKE_COLOR } from "theme";
import { timeAgo } from "utils/timeAgo";
import Comment from "./Comment";

const MAX_COMMENT_LENGTH = 500;

const PostWidget = ({ post, showComments = false }) => {
  const { _id: postId, likes = {}, commentCount = 0 } = post;
  const [isCommentsOpen, setIsCommentsOpen] = useState(showComments);
  const [comment, setComment] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isImageBroken, setIsImageBroken] = useState(false);
  const { comments, hasMore, isLoading, loadOlder, merge } = useComments(
    postId,
    isCommentsOpen
  );
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.user?._id);
  const ownPicture = useSelector((state) => state.user?.picturePath);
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
      const saved = await addComment(postId, comment);
      merge([saved.comment]);
      dispatch(setPost({ post: { ...post, commentCount: saved.commentCount } }));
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
    <Box component="article" borderBottom={1} borderColor="divider" pb={2.5} mb={1}>
      <Box display="flex" alignItems="center" gap={1} px={{ xs: 1.5, md: 0.5 }} py={1.5}>
        <UserRow
          user={{
            _id: post.userId,
            firstName: post.firstName,
            lastName: post.lastName,
            picturePath: post.userPicturePath,
            isPremium: post.isPremium,
          }}
          subtitle={subtitle}
          hasStory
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

      <Box px={{ xs: 1.5, md: 0.5 }} pt={0.5}>
        <Box display="flex" ml={-1}>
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
            aria-expanded={isCommentsOpen}
            color="inherit"
            onClick={() => setIsCommentsOpen(!isCommentsOpen)}
          >
            <CommentIcon sx={{ fontSize: 23 }} />
          </IconButton>
        </Box>

        <Typography fontWeight={600} mt={0.25}>
          {likeCount === 0
            ? "Be the first to like this"
            : `${likeCount} ${likeCount === 1 ? "like" : "likes"}`}
        </Typography>
        {post.description && (
          <Typography
            mt={0.75}
            sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
          >
            <strong>{name}</strong> {post.description}
          </Typography>
        )}

        {commentCount > 0 && (
          <Button
            color="inherit"
            size="small"
            onClick={() => setIsCommentsOpen(!isCommentsOpen)}
            sx={{
              mt: 0.75,
              p: 0,
              fontSize: 14,
              fontWeight: 400,
              color: "text.secondary",
              "&:hover": { bgcolor: "transparent", color: "text.primary" },
            }}
          >
            {isCommentsOpen && "Hide comments"}
            {!isCommentsOpen &&
              (commentCount === 1
                ? "View 1 comment"
                : `View all ${commentCount} comments`)}
          </Button>
        )}
        {isCommentsOpen && hasMore && (
          <Button size="small" disabled={isLoading} onClick={loadOlder} sx={{ mt: 1 }}>
            Load older comments
          </Button>
        )}
        {isCommentsOpen && comments.length > 0 && (
          <Box
            component="ul"
            display="flex"
            flexDirection="column"
            gap={2}
            maxHeight={320}
            overflow="auto"
            p={0}
            mt={1.5}
            mb={0}
            sx={{ listStyle: "none" }}
          >
            {comments.map((item) => (
              <Comment key={item._id} comment={item} />
            ))}
          </Box>
        )}

        <Box
          component="form"
          display="flex"
          alignItems="center"
          gap={1.5}
          mt={2}
          onSubmit={handleComment}
        >
          <UserImage image={ownPicture} size={32} />
          <Box
            display="flex"
            alignItems="center"
            flexGrow={1}
            minHeight={40}
            border={1}
            borderColor="divider"
            borderRadius="20px"
            pl={2}
            pr={0.5}
            sx={{ "&:focus-within": { borderColor: "text.secondary" } }}
          >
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
              <Button type="submit" size="small" disabled={isSaving}>
                Post
              </Button>
            )}
          </Box>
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
