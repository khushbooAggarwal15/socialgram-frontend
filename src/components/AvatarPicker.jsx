import { Avatar, Box, ButtonBase, Typography } from "@mui/material";
import { useDropzone } from "react-dropzone";
import { useDispatch } from "react-redux";
import { assetUrl } from "config";
import usePreview from "hooks/usePreview";
import { showNotice } from "state";
import { ACCEPTED_TYPES } from "./ImageDropzone";

/** A round profile picture with a button to choose another one. */
const AvatarPicker = ({ file, currentImage, onSelect, size = 96 }) => {
  const dispatch = useDispatch();
  const preview = usePreview(file);
  const { getInputProps, getRootProps, open } = useDropzone({
    accept: ACCEPTED_TYPES,
    multiple: false,
    noClick: true,
    noKeyboard: true,
    onDropAccepted: ([accepted]) => onSelect(accepted),
    onDropRejected: () =>
      dispatch(showNotice({ message: "Please choose one JPG or PNG photo." })),
  });
  const image = preview || assetUrl(currentImage);

  return (
    <Box {...getRootProps()} display="flex" justifyContent="center" py={1}>
      <input {...getInputProps()} />
      <ButtonBase
        onClick={open}
        sx={{ flexDirection: "column", gap: 1.5, borderRadius: 1, p: 1 }}
      >
        <Avatar alt="" src={image} sx={{ width: size, height: size }} />
        <Typography color="primary" fontWeight={600}>
          {image ? "Change photo" : "Add photo"}
        </Typography>
      </ButtonBase>
    </Box>
  );
};

export default AvatarPicker;
