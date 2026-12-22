import { useState } from "react";
import { ArrowBack } from "@mui/icons-material";
import {
  Box,
  Button,
  IconButton,
  InputBase,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { createPost, createStory } from "api";
import usePreview from "hooks/usePreview";
import { addPost, showNotice } from "state";
import { refreshStories } from "state/refresh";
import ConfirmDialog from "./ConfirmDialog";
import DialogShell from "./DialogShell";
import ImageDropzone from "./ImageDropzone";
import UserImage from "./UserImage";
import UserName from "./UserName";

const MAX_POST_LENGTH = 2000;

/** Choose a photo, then share it as a post with a caption, or as a story. */
const CreatePostDialog = ({ initialType, onClose, onPosted }) => {
  const [type, setType] = useState(initialType); // "post" or "story"
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const preview = usePreview(image);
  const isStory = type === "story";

  const handleClose = () => {
    if (isSharing) return;
    if (image) setIsDiscarding(true);
    else onClose();
  };

  const handleShare = async () => {
    setIsSharing(true);
    try {
      if (isStory) {
        await createStory(image);
        await refreshStories();
      } else {
        const post = await createPost({ description, picture: image });
        dispatch(addPost({ post }));
      }
      dispatch(
        showNotice({
          message: `Your ${type} has been shared.`,
          severity: "success",
        })
      );
      if (isStory) onClose();
      else onPosted();
    } catch (err) {
      dispatch(showNotice({ message: err.message }));
      setIsSharing(false);
    }
  };

  return (
    <DialogShell
      title={isStory ? "Create new story" : "Create new post"}
      maxWidth={image && !isStory ? "md" : "sm"}
      onClose={handleClose}
      left={
        image && (
          <IconButton
            aria-label="Choose another photo"
            color="inherit"
            disabled={isSharing}
            onClick={() => setImage(null)}
          >
            <ArrowBack />
          </IconButton>
        )
      }
      right={
        image && (
          <Button disabled={isSharing} onClick={handleShare}>
            {isSharing ? "Sharing..." : "Share"}
          </Button>
        )
      }
    >
      {!image && (
        <>
          <Tabs
            centered
            value={type}
            onChange={(event, value) => setType(value)}
            aria-label="What to create"
          >
            <Tab value="post" label="Post" />
            <Tab value="story" label="Story" />
          </Tabs>
          <ImageDropzone
            onSelect={setImage}
            placeholder={
              isStory ? "Share a photo for 24 hours" : "Drag photos here"
            }
            height={420}
          >
            {/* A click anywhere in the area opens the file picker. */}
            <Button variant="contained">Select from device</Button>
          </ImageDropzone>
        </>
      )}

      {image && (
        <Box
          display="flex"
          flexDirection={{ xs: "column", md: "row" }}
          minHeight={{ md: 480 }}
        >
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            flex={{ md: 3 }}
            bgcolor="#000000"
          >
            {preview && (
              <Box
                component="img"
                src={preview}
                alt="Your photo"
                sx={{
                  width: "100%",
                  maxHeight: { xs: isStory ? "70vh" : 300, md: 560 },
                  objectFit: "contain",
                }}
              />
            )}
          </Box>
          {!isStory && (
            <Box flex={{ md: 2 }} p={2}>
              <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
                <UserImage image={user?.picturePath} />
                {user && <UserName user={user} />}
              </Box>
              <InputBase
                autoFocus
                multiline
                fullWidth
                minRows={5}
                maxRows={14}
                placeholder="Write a caption..."
                disabled={isSharing}
                inputProps={{
                  maxLength: MAX_POST_LENGTH,
                  "aria-label": "Write a caption",
                }}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              <Typography
                variant="body2"
                color="text.secondary"
                textAlign="right"
              >
                {description.length.toLocaleString()}/
                {MAX_POST_LENGTH.toLocaleString()}
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {isDiscarding && (
        <ConfirmDialog
          title={`Discard ${type}?`}
          text="If you leave, your changes won't be saved."
          action="Discard"
          onConfirm={onClose}
          onClose={() => setIsDiscarding(false)}
        />
      )}
    </DialogShell>
  );
};

export default CreatePostDialog;
