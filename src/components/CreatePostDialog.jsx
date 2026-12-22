import { useState } from "react";
import { ArrowBack, Close } from "@mui/icons-material";
import {
  Box,
  Button,
  Dialog,
  IconButton,
  InputBase,
  Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { createPost } from "api";
import usePreview from "hooks/usePreview";
import { addPost, showNotice } from "state";
import ConfirmDialog from "./ConfirmDialog";
import ImageDropzone from "./ImageDropzone";
import UserImage from "./UserImage";

const MAX_POST_LENGTH = 2000;

/** Choose a photo, then write a caption and share. */
const CreatePostDialog = ({ onClose, onCreated }) => {
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const preview = usePreview(image);

  const handleClose = () => {
    if (isPosting) return;
    if (image) setIsDiscarding(true);
    else onClose();
  };

  const handlePost = async () => {
    setIsPosting(true);
    try {
      const post = await createPost({ description, picture: image });
      dispatch(addPost({ post }));
      dispatch(
        showNotice({
          message: "Your post has been shared.",
          severity: "success",
        })
      );
      onCreated();
    } catch (err) {
      dispatch(showNotice({ message: err.message }));
      setIsPosting(false);
    }
  };

  return (
    <Dialog open fullWidth maxWidth={image ? "md" : "sm"} onClose={handleClose}>
      <Box
        display="grid"
        gridTemplateColumns="80px 1fr 80px"
        alignItems="center"
        px={1}
        minHeight={48}
        borderBottom={1}
        borderColor="divider"
      >
        <Box>
          {image && (
            <IconButton
              aria-label="Choose another photo"
              disabled={isPosting}
              onClick={() => setImage(null)}
            >
              <ArrowBack />
            </IconButton>
          )}
        </Box>
        <Typography component="h2" fontSize={16} fontWeight={600} textAlign="center">
          Create new post
        </Typography>
        <Box textAlign="right">
          {image ? (
            <Button disabled={isPosting} onClick={handlePost}>
              {isPosting ? "Sharing..." : "Share"}
            </Button>
          ) : (
            <IconButton aria-label="Close" onClick={handleClose}>
              <Close />
            </IconButton>
          )}
        </Box>
      </Box>

      {!image && (
        <Box p={2}>
          <ImageDropzone
            onSelect={setImage}
            placeholder="Drag a photo here"
            height={400}
          >
            {/* A click anywhere in the box opens the file picker. */}
            <Button variant="contained" sx={{ mt: 2 }}>
              Select from device
            </Button>
          </ImageDropzone>
        </Box>
      )}

      {image && (
        <Box
          display="flex"
          flexDirection={{ xs: "column", md: "row" }}
          minHeight={{ md: 480 }}
          overflow="auto"
        >
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            flex={{ md: 3 }}
            bgcolor="field"
          >
            {preview && (
              <Box
                component="img"
                src={preview}
                alt="Your photo"
                sx={{
                  width: "100%",
                  maxHeight: { xs: 300, md: 560 },
                  objectFit: "contain",
                }}
              />
            )}
          </Box>
          <Box flex={{ md: 2 }} p={2}>
            <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
              <UserImage image={user?.picturePath} />
              <Typography fontWeight={600} noWrap>
                {user?.firstName} {user?.lastName}
              </Typography>
            </Box>
            <InputBase
              autoFocus
              multiline
              fullWidth
              minRows={5}
              maxRows={14}
              placeholder="Write a caption..."
              disabled={isPosting}
              inputProps={{
                maxLength: MAX_POST_LENGTH,
                "aria-label": "Write a caption",
              }}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Typography variant="body2" color="text.secondary" textAlign="right">
              {description.length.toLocaleString()}/
              {MAX_POST_LENGTH.toLocaleString()}
            </Typography>
          </Box>
        </Box>
      )}

      {isDiscarding && (
        <ConfirmDialog
          title="Discard post?"
          text="If you leave, your photo and caption won't be saved."
          action="Discard"
          onConfirm={onClose}
          onClose={() => setIsDiscarding(false)}
        />
      )}
    </Dialog>
  );
};

export default CreatePostDialog;
