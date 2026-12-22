import { useEffect, useState } from "react";
import { AddPhotoAlternateOutlined } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import Dropzone from "react-dropzone";
import { useDispatch } from "react-redux";
import { showNotice } from "state";

const ACCEPTED_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
};

const usePreview = (file) => {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) {
      setUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return url;
};

const ImageDropzone = ({ file, onSelect, placeholder, height = 120 }) => {
  const dispatch = useDispatch();
  const preview = usePreview(file);

  return (
    <Dropzone
      accept={ACCEPTED_TYPES}
      multiple={false}
      onDropAccepted={([accepted]) => onSelect(accepted)}
      onDropRejected={() =>
        dispatch(showNotice({ message: "Please choose one JPG or PNG image" }))
      }
    >
      {({ getRootProps, getInputProps }) => (
        <Box
          {...getRootProps()}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          height={height}
          overflow="hidden"
          borderRadius={1}
          border={1}
          borderColor="divider"
          color="text.secondary"
          sx={{ cursor: "pointer", bgcolor: "field" }}
        >
          <input {...getInputProps()} />
          {preview ? (
            <img
              src={preview}
              alt={`Selected: ${file.name}`}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          ) : (
            <>
              <AddPhotoAlternateOutlined fontSize="large" />
              <Typography>{placeholder}</Typography>
            </>
          )}
        </Box>
      )}
    </Dropzone>
  );
};

export default ImageDropzone;
