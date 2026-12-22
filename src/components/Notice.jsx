import { Alert, Snackbar } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { clearNotice } from "state";

/** Shows the latest success or error message at the top of the screen. */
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
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
    >
      <Alert severity={notice.severity} variant="filled" onClose={handleClose}>
        {notice.message}
      </Alert>
    </Snackbar>
  );
};

export default Notice;
