import { Box, Typography } from "@mui/material";
import { assetUrl } from "config";

const AdvertWidget = () => (
  <Box>
    <Typography fontWeight={600} color="text.secondary" mb={1}>
      Sponsored
    </Typography>
    <Box
      component="img"
      alt="advert"
      src={assetUrl("info4.jpeg")}
      sx={{ width: "100%", borderRadius: 1, display: "block", mb: 1 }}
    />
    <Typography fontWeight={600}>MikaCosmetics</Typography>
    <Typography variant="body2" color="text.secondary">
      Your pathway to stunning and immaculate beauty, with skin that shines like
      light.
    </Typography>
  </Box>
);

export default AdvertWidget;
