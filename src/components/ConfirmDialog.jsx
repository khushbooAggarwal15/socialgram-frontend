import { Box, Button, Dialog, Typography } from "@mui/material";

/** Asks before something that cannot be undone. */
const ConfirmDialog = ({ title, text, action, onConfirm, onClose }) => (
  <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
    <Box textAlign="center" px={4} py={3}>
      <Typography component="h2" fontSize={20}>
        {title}
      </Typography>
      <Typography color="text.secondary" mt={0.5}>
        {text}
      </Typography>
    </Box>
    {[
      { label: action, color: "error", onClick: onConfirm },
      { label: "Cancel", color: "inherit", onClick: onClose },
    ].map(({ label, ...props }) => (
      <Button
        key={label}
        {...props}
        sx={{ py: 1.5, borderRadius: 0, borderTop: 1, borderColor: "divider" }}
      >
        {label}
      </Button>
    ))}
  </Dialog>
);

export default ConfirmDialog;
