import { Verified } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";

/** A name, followed by the badge of people who have Premium. */
const UserName = ({ user, badgeSize = 16, ...props }) => (
  <Box display="flex" alignItems="center" gap={0.5} minWidth={0}>
    <Typography noWrap fontWeight={600} {...props}>
      {user.firstName} {user.lastName}
    </Typography>
    {user.isPremium && (
      <Verified
        color="primary"
        titleAccess="Premium member"
        sx={{ fontSize: badgeSize, flexShrink: 0 }}
      />
    )}
  </Box>
);

export default UserName;
