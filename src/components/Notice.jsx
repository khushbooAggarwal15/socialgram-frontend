import { ErrorOutline } from "@mui/icons-material";
import { Box, Snackbar, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { clearNotice } from "state";

/** Shows the latest success or error message at the bottom of the screen. */
const Notice = () => {
  const dispatch = useDispatch();
  const notice = useSelector((state) => state.notice);
  if (!notice) return null;

  const handleClose = (event, reason) => {
    if (reason !== "clickaway") dispatch(clearNotice());
  };

  return (
    <Snackbar
      open
      key={notice.message}
      autoHideDuration={4000}
      onClose={handleClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      // Above the navigation bar on phones.
      sx={{ bottom: { xs: 72, md: 24 } }}
    >
      <Box
        role="alert"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 2.5,
          py: 1.5,
          borderRadius: 2,
          color: "#FFFFFF",
          bgcolor: "#262626",
        }}
      >
        {notice.severity === "error" && (
          <ErrorOutline fontSize="small" color="error" />
        )}
        <Typography>{notice.message}</Typography>
      </Box>
    </Snackbar>
  );
};

export default Notice;
