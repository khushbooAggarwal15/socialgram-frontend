import { Box, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import UserImage from "./UserImage";

/** Picture, name and an optional second line. The whole row opens the profile. */
const UserRow = ({ userId, name, subtitle, picturePath, size, ring, onClick }) => (
  <Box
    component={Link}
    to={`/profile/${userId}`}
    onClick={onClick}
    display="flex"
    alignItems="center"
    gap="0.75rem"
    minWidth={0}
    flexGrow={1}
    sx={{ color: "inherit", textDecoration: "none" }}
  >
    <UserImage image={picturePath} size={size} ring={ring} />
    <Box minWidth={0}>
      <Typography noWrap fontWeight={600}>
        {name}
      </Typography>
      {subtitle && (
        <Typography noWrap variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      )}
    </Box>
  </Box>
);

export default UserRow;
