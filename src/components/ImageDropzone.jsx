import { CollectionsOutlined } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import Dropzone from "react-dropzone";
import { useDispatch } from "react-redux";
import { showNotice } from "state";

export const ACCEPTED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
};

/** A borderless area to drop a photo on; a click opens the file picker. */
const ImageDropzone = ({ onSelect, placeholder, height, children }) => {
  const dispatch = useDispatch();

  return (
    <Dropzone
      accept={ACCEPTED_TYPES}
      multiple={false}
      onDropAccepted={([accepted]) => onSelect(accepted)}
      onDropRejected={() =>
        dispatch(showNotice({ message: "Please choose one JPG or PNG photo." }))
      }
    >
      {({ getRootProps, getInputProps, isDragActive }) => (
        <Box
          {...getRootProps()}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          height={height}
          overflow="hidden"
          gap={2}
          bgcolor={isDragActive ? "action.hover" : undefined}
          sx={{ cursor: "pointer" }}
        >
          <input {...getInputProps()} />
          <CollectionsOutlined sx={{ fontSize: 80, strokeWidth: 0.5 }} />
          <Typography fontSize={20}>{placeholder}</Typography>
          {children}
        </Box>
      )}
    </Dropzone>
  );
};

export default ImageDropzone;
