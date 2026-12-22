import { Close } from "@mui/icons-material";
import { Box, Dialog, IconButton, Typography } from "@mui/material";

/** A dialog with a centred title. `left` and `right` go beside the title. */
const DialogShell = ({ title, left, right, onClose, children, ...props }) => (
  <Dialog open fullWidth onClose={onClose} {...props}>
    <Box
      display="grid"
      gridTemplateColumns="88px 1fr 88px"
      alignItems="center"
      flexShrink={0}
      px={1}
      minHeight={52}
      borderBottom={1}
      borderColor="divider"
    >
      <Box>{left}</Box>
      <Typography component="h2" fontSize={16} fontWeight={700} textAlign="center">
        {title}
      </Typography>
      <Box textAlign="right">
        {right ?? (
          <IconButton aria-label="Close" color="inherit" onClick={onClose}>
            <Close />
          </IconButton>
        )}
      </Box>
    </Box>
    <Box overflow="auto">{children}</Box>
  </Dialog>
);

export default DialogShell;
