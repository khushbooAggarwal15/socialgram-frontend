import { Typography } from "@mui/material";
import { APP_NAME } from "config";
import { LOGO_FONT } from "theme";

const Logo = ({ size = "2rem", ...props }) => (
  <Typography
    fontFamily={LOGO_FONT}
    fontSize={size}
    lineHeight={1.2}
    {...props}
  >
    {APP_NAME}
  </Typography>
);

export default Logo;
