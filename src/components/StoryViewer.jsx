import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Close,
  DeleteOutlined,
  VisibilityOutlined,
} from "@mui/icons-material";
import { Box, Button, Dialog, IconButton, Typography } from "@mui/material";
import { keyframes } from "@mui/system";
import { useDispatch, useSelector } from "react-redux";
import { deleteStory, fetchStoryViewers, viewStory } from "api";
import { serverUrl } from "config";
import { closeStories, markStorySeen, openStories, showNotice } from "state";
import { refreshStories } from "state/refresh";
import { timeAgo } from "utils/timeAgo";
import ConfirmDialog from "./ConfirmDialog";
import DialogShell from "./DialogShell";
import UserRow from "./UserRow";

const SECONDS_PER_STORY = 5;
const fill = keyframes`from { width: 0; } to { width: 100%; }`;

const ViewerList = ({ viewers, onClose, onSelect }) => (
  <DialogShell title="Viewers" maxWidth="xs" onClose={onClose}>
    <Box display="flex" flexDirection="column" gap={2} p={2} minHeight={160}>
      {viewers.length === 0 && (
        <Typography color="text.secondary" textAlign="center" py={4}>
          No views yet.
        </Typography>
      )}
      {viewers.map((user) => (
        <UserRow key={user._id} user={user} size={44} onClick={onSelect} />
      ))}
    </Box>
  </DialogShell>
);

/** The stories of one person, played one after the other. */
const Stories = ({ group, isOwn, onNext, onPrevious, onClose }) => {
  const { user, stories } = group;
  const [index, setIndex] = useState(() =>
    Math.max(0, isOwn ? 0 : stories.findIndex((story) => !story.isSeen))
  );
  const [loadedId, setLoadedId] = useState(null);
  const [isHeld, setIsHeld] = useState(false);
  const [viewers, setViewers] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const dispatch = useDispatch();

  // The list gets shorter when a story is deleted.
  const position = Math.min(index, stories.length - 1);
  const { _id: storyId, pictureUrl, createdAt, isSeen, viewCount } =
    stories[position];
  const isPaused =
    isHeld || isDeleting || viewers !== null || loadedId !== storyId;

  useEffect(() => {
    if (isSeen) return;
    dispatch(markStorySeen({ storyId }));
    // Not worth interrupting the user for if this fails.
    viewStory(storyId).catch(() => {});
  }, [storyId, isSeen, dispatch]);

  const showNext = () =>
    position < stories.length - 1 ? setIndex(position + 1) : onNext();
  const showPrevious = () =>
    position > 0 ? setIndex(position - 1) : onPrevious();

  const handleError = (err) => dispatch(showNotice({ message: err.message }));
  const handleViewers = () =>
    fetchStoryViewers(storyId).then(setViewers).catch(handleError);
  const handleDelete = async () => {
    setIsDeleting(false);
    try {
      await deleteStory(storyId);
      if (stories.length === 1) onClose();
      await refreshStories();
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <Box
      position="relative"
      height="100%"
      maxWidth="100%"
      bgcolor="#000000"
      overflow="hidden"
      borderRadius={{ sm: 1 }}
      sx={{ aspectRatio: { sm: "9 / 16" }, width: { xs: "100%", sm: "auto" } }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") showNext();
        if (event.key === "ArrowLeft") showPrevious();
      }}
    >
      <Box
        component="img"
        key={storyId}
        src={serverUrl(pictureUrl)}
        alt={`Story of ${user.firstName}`}
        onLoad={() => setLoadedId(storyId)}
        onError={() => {
          setLoadedId(storyId);
          // The link stops working after a while, so ask for a new one.
          refreshStories();
        }}
        onPointerDown={() => setIsHeld(true)}
        onPointerUp={() => setIsHeld(false)}
        onPointerLeave={() => setIsHeld(false)}
        draggable={false}
        sx={{ width: "100%", height: "100%", objectFit: "contain" }}
      />

      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        p={1.5}
        sx={{ background: "linear-gradient(rgba(0, 0, 0, 0.6), transparent)" }}
      >
        <Box display="flex" gap={0.5} mb={1.5}>
          {stories.map((story, i) => (
            <Box
              key={story._id}
              flex={1}
              height={2}
              borderRadius={1}
              overflow="hidden"
              bgcolor="rgba(255, 255, 255, 0.35)"
            >
              <Box
                height="100%"
                bgcolor="#FFFFFF"
                width={i < position ? "100%" : 0}
                onAnimationEnd={showNext}
                sx={
                  i === position
                    ? {
                        animation: `${fill} ${SECONDS_PER_STORY}s linear forwards`,
                        animationPlayState: isPaused ? "paused" : "running",
                      }
                    : undefined
                }
              />
            </Box>
          ))}
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <UserRow
            user={user}
            subtitle={
              <Box component="span" color="rgba(255, 255, 255, 0.8)">
                {timeAgo(createdAt)}
              </Box>
            }
            onClick={onClose}
          />
          {isOwn && (
            <IconButton
              aria-label="Delete story"
              color="inherit"
              onClick={() => setIsDeleting(true)}
            >
              <DeleteOutlined />
            </IconButton>
          )}
          <IconButton aria-label="Close stories" color="inherit" onClick={onClose}>
            <Close />
          </IconButton>
        </Box>
      </Box>

      {[
        { label: "Previous story", side: "left", Icon: ChevronLeft, onClick: showPrevious },
        { label: "Next story", side: "right", Icon: ChevronRight, onClick: showNext },
      ].map(({ label, side, Icon, onClick }) => (
        <IconButton
          key={side}
          aria-label={label}
          onClick={onClick}
          sx={{
            position: "absolute",
            top: "50%",
            [side]: 8,
            color: "#FFFFFF",
            bgcolor: "rgba(0, 0, 0, 0.35)",
            "&:hover": { bgcolor: "rgba(0, 0, 0, 0.55)" },
          }}
        >
          <Icon />
        </IconButton>
      ))}

      {isOwn && (
        <Button
          color="inherit"
          startIcon={<VisibilityOutlined />}
          onClick={handleViewers}
          sx={{ position: "absolute", left: 12, bottom: 12 }}
        >
          Seen by {viewCount ?? 0}
        </Button>
      )}

      {viewers && (
        <ViewerList
          viewers={viewers}
          onClose={() => setViewers(null)}
          onSelect={onClose}
        />
      )}
      {isDeleting && (
        <ConfirmDialog
          title="Delete story?"
          text="It will disappear for everyone."
          action="Delete"
          onConfirm={handleDelete}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </Box>
  );
};

/** Covers the screen while somebody's stories are open. */
const StoryViewer = () => {
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.openStoryUserId);
  const groups = useSelector((state) => state.stories);
  const ownId = useSelector((state) => state.user?._id);
  const position = groups.findIndex(({ user }) => user._id === userId);
  if (position === -1) return null;

  const close = () => dispatch(closeStories());
  const show = (group) =>
    group ? dispatch(openStories({ userId: group.user._id })) : close();
  const isOwn = userId === ownId;

  return (
    <Dialog
      open
      fullScreen
      onClose={close}
      PaperProps={{
        "aria-label": "Stories",
        sx: {
          borderRadius: 0,
          bgcolor: "#1A1A1A",
          color: "#FFFFFF",
          alignItems: "center",
          p: { sm: 2 },
        },
      }}
    >
      <Stories
        key={userId}
        group={groups[position]}
        isOwn={isOwn}
        onNext={() => (isOwn ? close() : show(groups[position + 1]))}
        onPrevious={() => position > 0 && show(groups[position - 1])}
        onClose={close}
      />
    </Dialog>
  );
};

export default StoryViewer;
