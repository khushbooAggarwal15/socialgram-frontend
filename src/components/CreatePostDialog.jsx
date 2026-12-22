import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogTitle,
  InputBase,
} from "@mui/material";
import { useDispatch } from "react-redux";
import { createPost } from "api";
import { addPost, showNotice } from "state";
import ImageDropzone from "./ImageDropzone";

const MAX_POST_LENGTH = 2000;

const CreatePostDialog = ({ onClose, onCreated }) => {
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const dispatch = useDispatch();
  const isEmpty = !description.trim() && !image;

  const handlePost = async () => {
    setIsPosting(true);
    try {
      const post = await createPost({ description, picture: image });
      dispatch(addPost({ post }));
      dispatch(showNotice({ message: "Post shared", severity: "success" }));
      onCreated();
    } catch (err) {
      dispatch(showNotice({ message: err.message }));
      setIsPosting(false);
    }
  };

  return (
    <Dialog
      open
      fullWidth
      maxWidth="xs"
      onClose={isPosting ? undefined : onClose}
    >
      <DialogTitle textAlign="center" fontSize="1rem" fontWeight={600}>
        Create new post
      </DialogTitle>
      <Box px={3}>
        <ImageDropzone
          file={image}
          onSelect={setImage}
          placeholder="Drag a photo here, or click to choose"
          height={300}
        />
        {image && (
          <Button size="small" color="error" onClick={() => setImage(null)}>
            Remove photo
          </Button>
        )}
        <InputBase
          multiline
          fullWidth
          minRows={3}
          maxRows={8}
          placeholder="Write a caption..."
          inputProps={{
            maxLength: MAX_POST_LENGTH,
            "aria-label": "Write a caption",
          }}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          sx={{ mt: 1 }}
        />
      </Box>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button color="inherit" disabled={isPosting} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={isEmpty || isPosting}
          onClick={handlePost}
        >
          {isPosting ? "Sharing..." : "Share"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreatePostDialog;
